<?php

declare(strict_types=1);

namespace Redirecting\Api;

use WP_REST_Request;
use WP_REST_Response;

final class SettingsController {
	private const OPTION_KEY = 'redirecting_settings';

	private const DEFAULTS = [
		'webhook_url'          => '',
		'webhook_secret'       => '',
		'log_404s'             => true,
		'anonymize_ips'        => false,
		'event_retention_days' => 90,
	];

	public function get( WP_REST_Request $request ): WP_REST_Response {
		$stored   = (array) get_option( self::OPTION_KEY, [] );
		$settings = array_merge( self::DEFAULTS, $stored );

		// Never expose the secret over the API
		$settings['webhook_secret'] = empty( $settings['webhook_secret'] ) ? '' : '••••••••';

		return new WP_REST_Response( $settings );
	}

	public function update( WP_REST_Request $request ): WP_REST_Response {
		$stored  = (array) get_option( self::OPTION_KEY, [] );
		$updated = array_merge( self::DEFAULTS, $stored );

		$allowed = [
			'webhook_url'          => 'string',
			'log_404s'             => 'bool',
			'anonymize_ips'        => 'bool',
			'event_retention_days' => 'int',
		];

		foreach ( $allowed as $key => $type ) {
			if ( $request->has_param( $key ) ) {
				$updated[ $key ] = match ( $type ) {
					'bool'  => (bool) $request->get_param( $key ),
					'int'   => (int) $request->get_param( $key ),
					default => (string) $request->get_param( $key ),
				};
			}
		}

		// Only update the secret if a non-masked value is provided
		if ( $request->has_param( 'webhook_secret' ) ) {
			$secret = (string) $request->get_param( 'webhook_secret' );
			if ( $secret !== '••••••••' ) {
				$updated['webhook_secret'] = $secret;
			}
		}

		update_option( self::OPTION_KEY, $updated );

		$updated['webhook_secret'] = empty( $updated['webhook_secret'] ) ? '' : '••••••••';
		return new WP_REST_Response( $updated );
	}
}
