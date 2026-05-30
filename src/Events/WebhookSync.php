<?php

declare(strict_types=1);

namespace Redirecting\Events;

final class WebhookSync {
	private const BATCH_SIZE = 100;

	public function flush(): void {
		global $wpdb;

		$settings      = get_option( 'redirecting_settings', [] );
		$webhookUrl    = (string) ( $settings['webhook_url'] ?? '' );
		$webhookSecret = (string) ( $settings['webhook_secret'] ?? '' );

		if ( empty( $webhookUrl ) ) {
			return;
		}

		$table  = $wpdb->prefix . 'redirecting_events';
		$events = $wpdb->get_results(
			$wpdb->prepare(
				"SELECT * FROM {$table} WHERE synced_at IS NULL ORDER BY occurred_at ASC LIMIT %d",
				self::BATCH_SIZE
			),
			ARRAY_A
		);

		if ( empty( $events ) ) {
			return;
		}

		$payload   = (string) wp_json_encode( [ 'events' => $events ] );
		$signature = 'sha256=' . hash_hmac( 'sha256', $payload, $webhookSecret );

		$response = wp_remote_post(
			$webhookUrl,
			[
				'body'    => $payload,
				'headers' => [
					'Content-Type'            => 'application/json',
					'X-Redirecting-Signature' => $signature,
				],
				'timeout' => 10,
			]
		);

		if ( is_wp_error( $response ) ) {
			return;
		}

		$statusCode = (int) wp_remote_retrieve_response_code( $response );
		if ( $statusCode < 200 || $statusCode >= 300 ) {
			return;
		}

		$ids          = array_column( $events, 'id' );
		$placeholders = implode( ',', array_fill( 0, count( $ids ), '%d' ) );

		$wpdb->query(
			$wpdb->prepare(
				// phpcs:ignore WordPress.DB.PreparedSQLPlaceholders.UnfinishedPrepare
				"UPDATE {$table} SET synced_at = NOW() WHERE id IN ({$placeholders})",
				...$ids
			)
		);
	}
}
