<?php

declare(strict_types=1);

namespace Redirecting\Api;

use Redirecting\Events\WebhookSync;
use WP_REST_Request;
use WP_REST_Response;

final class EventsController {
	public function list( WP_REST_Request $request ): WP_REST_Response {
		global $wpdb;

		$page    = max( 1, (int) ( $request->get_param( 'page' ) ?? 1 ) );
		$perPage = min( 100, max( 1, (int) ( $request->get_param( 'per_page' ) ?? 50 ) ) );
		$offset  = ( $page - 1 ) * $perPage;
		$table   = $wpdb->prefix . 'redirecting_events';

		$where  = 'WHERE 1=1';
		$params = [];

		$type = $request->get_param( 'type' );
		if ( $type !== null ) {
			$where   .= ' AND event_type = %s';
			$params[] = (string) $type;
		}

		$since = $request->get_param( 'since' );
		if ( $since !== null ) {
			$where   .= ' AND occurred_at >= %s';
			$params[] = (string) $since;
		}

		$total = (int) $wpdb->get_var(
			empty( $params )
				? "SELECT COUNT(*) FROM {$table} {$where}"
				: $wpdb->prepare( "SELECT COUNT(*) FROM {$table} {$where}", ...$params )
		);

		$limitedParams = array_merge( $params, [ $perPage, $offset ] );
		$rows          = $wpdb->get_results(
			$wpdb->prepare(
				"SELECT * FROM {$table} {$where} ORDER BY occurred_at DESC LIMIT %d OFFSET %d",
				...$limitedParams
			),
			ARRAY_A
		);

		return new WP_REST_Response( [
			'items'    => $rows,
			'total'    => $total,
			'page'     => $page,
			'per_page' => $perPage,
		] );
	}

	public function clear( WP_REST_Request $request ): WP_REST_Response {
		global $wpdb;

		$table = $wpdb->prefix . 'redirecting_events';
		$type  = $request->get_param( 'type' );

		if ( $type !== null ) {
			$wpdb->delete( $table, [ 'event_type' => (string) $type ], [ '%s' ] );
		} else {
			$wpdb->query( "TRUNCATE TABLE {$table}" );
		}

		return new WP_REST_Response( [ 'success' => true ] );
	}

	public function sync( WP_REST_Request $request ): WP_REST_Response {
		( new WebhookSync() )->flush();
		return new WP_REST_Response( [ 'success' => true ] );
	}

	public function topNotFound(): WP_REST_Response {
		global $wpdb;

		$table = $wpdb->prefix . 'redirecting_events';
		$rows  = $wpdb->get_results(
			"SELECT source_url, COUNT(*) AS hits, MAX(occurred_at) AS last_seen
			 FROM {$table}
			 WHERE event_type = '404'
			 GROUP BY source_url
			 ORDER BY last_seen DESC
			 LIMIT 5",
			ARRAY_A
		);

		return new WP_REST_Response( array_map( static fn( $r ) => [
			'source_url' => $r['source_url'],
			'hits'       => (int) $r['hits'],
			'last_seen'  => $r['last_seen'],
		], $rows ?? [] ) );
	}
}
