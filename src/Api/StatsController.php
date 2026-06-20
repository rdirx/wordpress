<?php

declare(strict_types=1);

namespace Redirecting\Api;

use WP_REST_Response;

final class StatsController {
	public function get(): WP_REST_Response {
		global $wpdb;

		$rulesTable  = $wpdb->prefix . 'redirecting_rules';
		$eventsTable = $wpdb->prefix . 'redirecting_events';

		$active   = (int) $wpdb->get_var( "SELECT COUNT(*) FROM {$rulesTable} WHERE enabled = 1" );
		$hits30d  = (int) $wpdb->get_var(
			$wpdb->prepare(
				"SELECT COUNT(*) FROM {$eventsTable} WHERE event_type = 'redirect' AND occurred_at >= %s",
				gmdate( 'Y-m-d H:i:s', strtotime( '-30 days' ) )
			)
		);
		$notFound = (int) $wpdb->get_var( "SELECT COUNT(*) FROM {$eventsTable} WHERE event_type = '404'" );

		return new WP_REST_Response( [
			'active'      => $active,
			'hits_30d'    => $hits30d,
			'not_found'   => $notFound,
			'avg_per_day' => (int) round( $hits30d / 30 ),
		] );
	}
}
