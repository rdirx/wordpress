<?php

declare(strict_types=1);

namespace Redirecting\Api;

use Redirecting\Enums\ActionType;
use Redirecting\Enums\HttpCode;
use Redirecting\Models\Rule;
use WP_REST_Request;
use WP_REST_Response;

final class RulesController {
	public function list( WP_REST_Request $request ): WP_REST_Response {
		global $wpdb;

		$page    = max( 1, (int) ( $request->get_param( 'page' ) ?? 1 ) );
		$perPage = min( 100, max( 1, (int) ( $request->get_param( 'per_page' ) ?? 20 ) ) );
		$offset  = ( $page - 1 ) * $perPage;

		$table = $wpdb->prefix . 'redirecting_rules';
		$total = (int) $wpdb->get_var( "SELECT COUNT(*) FROM {$table}" );
		$rows  = $wpdb->get_results(
			$wpdb->prepare(
				"SELECT * FROM {$table} ORDER BY created_at DESC LIMIT %d OFFSET %d",
				$perPage,
				$offset
			),
			ARRAY_A
		);

		return new WP_REST_Response( [
			'items'    => array_map( static fn( $row ) => Rule::fromRow( $row )->toArray(), $rows ),
			'total'    => $total,
			'page'     => $page,
			'per_page' => $perPage,
		] );
	}

	public function create( WP_REST_Request $request ): WP_REST_Response {
		global $wpdb;

		$actionType = ActionType::tryFrom( (string) $request->get_param( 'action_type' ) );
		$actionCode = HttpCode::tryFrom( (int) $request->get_param( 'action_code' ) );

		$sourceUrl = trim( (string) $request->get_param( 'source_url' ) );
		if ( $sourceUrl === '' ) {
			return new WP_REST_Response( [ 'message' => 'source_url is required.' ], 422 );
		}

		if ( $actionType === null || $actionCode === null ) {
			return new WP_REST_Response( [ 'message' => 'Invalid action_type or action_code.' ], 422 );
		}

		$matchFlags = (array) ( $request->get_param( 'match_flags' ) ?? [] );
		if ( $request->has_param( 'ignore_qs' ) ) {
			$matchFlags['ignore_qs'] = (bool) $request->get_param( 'ignore_qs' );
		}
		if ( $request->has_param( 'apply_when' ) ) {
			$matchFlags['apply_when'] = (string) $request->get_param( 'apply_when' );
		}
		if ( $request->has_param( 'referrer' ) ) {
			$matchFlags['referrer'] = (string) $request->get_param( 'referrer' );
		}

		$table = $wpdb->prefix . 'redirecting_rules';
		$wpdb->insert(
			$table,
			[
				'source_url'  => $sourceUrl,
				'is_regex'    => (int) (bool) $request->get_param( 'is_regex' ),
				'match_flags' => wp_json_encode( $matchFlags ),
				'action_type' => $actionType->value,
				'action_code' => $actionCode->value,
				'action_data' => wp_json_encode( [ 'target' => $request->get_param( 'target_url' ) ] ),
				'title'       => (string) ( $request->get_param( 'title' ) ?? '' ),
				'enabled'     => 1,
			],
			[ '%s', '%d', '%s', '%s', '%d', '%s', '%s', '%d' ]
		);

		$row = $wpdb->get_row(
			$wpdb->prepare( "SELECT * FROM {$table} WHERE id = %d", $wpdb->insert_id ),
			ARRAY_A
		);

		return new WP_REST_Response( Rule::fromRow( $row )->toArray(), 201 );
	}

	public function update( WP_REST_Request $request ): WP_REST_Response {
		global $wpdb;

		$id    = (int) $request->get_param( 'id' );
		$table = $wpdb->prefix . 'redirecting_rules';

		$data   = [];
		$format = [];

		if ( $request->has_param( 'source_url' ) ) {
			$data['source_url'] = (string) $request->get_param( 'source_url' );
			$format[]           = '%s';
		}
		if ( $request->has_param( 'is_regex' ) ) {
			$data['is_regex'] = (int) (bool) $request->get_param( 'is_regex' );
			$format[]         = '%d';
		}
		if ( $request->has_param( 'action_type' ) ) {
			$actionType = ActionType::tryFrom( (string) $request->get_param( 'action_type' ) );
			if ( $actionType === null ) {
				return new WP_REST_Response( [ 'message' => 'Invalid action_type.' ], 422 );
			}
			$data['action_type'] = $actionType->value;
			$format[]            = '%s';
		}
		if ( $request->has_param( 'action_code' ) ) {
			$actionCode = HttpCode::tryFrom( (int) $request->get_param( 'action_code' ) );
			if ( $actionCode === null ) {
				return new WP_REST_Response( [ 'message' => 'Invalid action_code.' ], 422 );
			}
			$data['action_code'] = $actionCode->value;
			$format[]            = '%d';
		}
		if ( $request->has_param( 'target_url' ) ) {
			$data['action_data'] = (string) wp_json_encode( [ 'target' => $request->get_param( 'target_url' ) ] );
			$format[]            = '%s';
		}
		if ( $request->has_param( 'enabled' ) ) {
			$data['enabled'] = (int) (bool) $request->get_param( 'enabled' );
			$format[]        = '%d';
		}
		if ( $request->has_param( 'title' ) ) {
			$data['title'] = (string) $request->get_param( 'title' );
			$format[]      = '%s';
		}
		if ( $request->has_param( 'match_flags' ) || $request->has_param( 'ignore_qs' ) || $request->has_param( 'apply_when' ) || $request->has_param( 'referrer' ) ) {
			$existing = $wpdb->get_var( $wpdb->prepare( "SELECT match_flags FROM {$table} WHERE id = %d", $id ) );
			$flags    = (array) ( json_decode( $existing ?? '{}', true ) ?? [] );
			if ( $request->has_param( 'match_flags' ) ) {
				$flags = array_merge( $flags, (array) $request->get_param( 'match_flags' ) );
			}
			if ( $request->has_param( 'ignore_qs' ) ) {
				$flags['ignore_qs'] = (bool) $request->get_param( 'ignore_qs' );
			}
			if ( $request->has_param( 'apply_when' ) ) {
				$flags['apply_when'] = (string) $request->get_param( 'apply_when' );
			}
			if ( $request->has_param( 'referrer' ) ) {
				$flags['referrer'] = (string) $request->get_param( 'referrer' );
			}
			$data['match_flags'] = (string) wp_json_encode( $flags );
			$format[]            = '%s';
		}

		if ( empty( $data ) ) {
			return new WP_REST_Response( [ 'message' => 'Nothing to update.' ], 422 );
		}

		$data['updated_at'] = current_time( 'mysql' );
		$format[]           = '%s';

		$wpdb->update( $table, $data, [ 'id' => $id ], $format, [ '%d' ] );

		$row = $wpdb->get_row( $wpdb->prepare( "SELECT * FROM {$table} WHERE id = %d", $id ), ARRAY_A );
		if ( ! $row ) {
			return new WP_REST_Response( [ 'message' => 'Not found.' ], 404 );
		}

		return new WP_REST_Response( Rule::fromRow( $row )->toArray() );
	}

	public function delete( WP_REST_Request $request ): WP_REST_Response {
		global $wpdb;

		$id    = (int) $request->get_param( 'id' );
		$table = $wpdb->prefix . 'redirecting_rules';

		$deleted = $wpdb->delete( $table, [ 'id' => $id ], [ '%d' ] );
		if ( ! $deleted ) {
			return new WP_REST_Response( [ 'message' => 'Not found.' ], 404 );
		}

		return new WP_REST_Response( null, 204 );
	}

	public function bulk( WP_REST_Request $request ): WP_REST_Response {
		global $wpdb;

		$ids    = array_map( 'intval', (array) $request->get_param( 'ids' ) );
		$action = (string) $request->get_param( 'action' );
		$table  = $wpdb->prefix . 'redirecting_rules';

		if ( empty( $ids ) ) {
			return new WP_REST_Response( [ 'message' => 'No IDs provided.' ], 422 );
		}

		if ( ! in_array( $action, [ 'enable', 'disable', 'delete' ], true ) ) {
			return new WP_REST_Response( [ 'message' => 'Invalid action.' ], 422 );
		}

		$placeholders = implode( ',', array_fill( 0, count( $ids ), '%d' ) );

		match ( $action ) {
			'enable'  => $wpdb->query( $wpdb->prepare( "UPDATE {$table} SET enabled = 1 WHERE id IN ({$placeholders})", ...$ids ) ),
			'disable' => $wpdb->query( $wpdb->prepare( "UPDATE {$table} SET enabled = 0 WHERE id IN ({$placeholders})", ...$ids ) ),
			'delete'  => $wpdb->query( $wpdb->prepare( "DELETE FROM {$table} WHERE id IN ({$placeholders})", ...$ids ) ),
			default   => null,
		};

		return new WP_REST_Response( [ 'success' => true ] );
	}
}
