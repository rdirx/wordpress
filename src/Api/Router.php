<?php

declare(strict_types=1);

namespace Redirecting\Api;

final class Router {
	public function register(): void {
		$rules    = new RulesController();
		$events   = new EventsController();
		$settings = new SettingsController();
		$stats    = new StatsController();

		$auth = static fn() => current_user_can( 'manage_options' );

		register_rest_route(
			'redirecting/v1',
			'/rules',
			[
				[ 'methods' => 'GET', 'callback' => [ $rules, 'list' ], 'permission_callback' => $auth ],
				[ 'methods' => 'POST', 'callback' => [ $rules, 'create' ], 'permission_callback' => $auth ],
			]
		);

		register_rest_route(
			'redirecting/v1',
			'/rules/bulk',
			[
				[ 'methods' => 'POST', 'callback' => [ $rules, 'bulk' ], 'permission_callback' => $auth ],
			]
		);

		register_rest_route(
			'redirecting/v1',
			'/rules/(?P<id>\d+)',
			[
				[ 'methods' => 'PUT', 'callback' => [ $rules, 'update' ], 'permission_callback' => $auth ],
				[ 'methods' => 'DELETE', 'callback' => [ $rules, 'delete' ], 'permission_callback' => $auth ],
			]
		);

		register_rest_route(
			'redirecting/v1',
			'/events',
			[
				[ 'methods' => 'GET', 'callback' => [ $events, 'list' ], 'permission_callback' => $auth ],
				[ 'methods' => 'DELETE', 'callback' => [ $events, 'clear' ], 'permission_callback' => $auth ],
			]
		);

		register_rest_route(
			'redirecting/v1',
			'/events/sync',
			[
				[ 'methods' => 'POST', 'callback' => [ $events, 'sync' ], 'permission_callback' => $auth ],
			]
		);

		register_rest_route(
			'redirecting/v1',
			'/settings',
			[
				[ 'methods' => 'GET', 'callback' => [ $settings, 'get' ], 'permission_callback' => $auth ],
				[ 'methods' => 'PUT', 'callback' => [ $settings, 'update' ], 'permission_callback' => $auth ],
			]
		);

		register_rest_route(
			'redirecting/v1',
			'/stats',
			[
				[ 'methods' => 'GET', 'callback' => [ $stats, 'get' ], 'permission_callback' => $auth ],
			]
		);

		register_rest_route(
			'redirecting/v1',
			'/events/top-404s',
			[
				[ 'methods' => 'GET', 'callback' => [ $events, 'topNotFound' ], 'permission_callback' => $auth ],
			]
		);
	}
}
