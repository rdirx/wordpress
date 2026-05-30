<?php

declare(strict_types=1);

namespace Redirecting;

use Redirecting\Admin\AdminPage;
use Redirecting\Api\Router;
use Redirecting\Database\Installer;
use Redirecting\Events\EventQueue;
use Redirecting\Events\WebhookSync;
use Redirecting\Http\FourOhFourTracker;
use Redirecting\Http\RequestHandler;
use Redirecting\Matching\Matcher;
use Redirecting\Matching\UrlNormalizer;

final class Plugin {
	public function __construct( private readonly string $file ) {}

	public function boot(): void {
		Installer::maybeUpgrade();

		add_filter( 'cron_schedules', [ self::class, 'addCronSchedules' ] );

		// Intercept redirects immediately — still in plugins_loaded context
		( new RequestHandler( new Matcher( new UrlNormalizer() ), new EventQueue() ) )->handle();

		add_action( 'wp', [ new FourOhFourTracker( new EventQueue() ), 'track' ] );
		add_action( 'rest_api_init', [ new Router(), 'register' ] );
		add_action( 'redirecting_sync_events', [ new WebhookSync(), 'flush' ] );

		if ( is_admin() ) {
			add_action( 'admin_menu', [ new AdminPage( $this->file ), 'register' ] );
		}

		add_action( 'redirecting_purge_events', [ self::class, 'purgeOldEvents' ] );
		if ( ! wp_next_scheduled( 'redirecting_purge_events' ) ) {
			wp_schedule_event( time(), 'daily', 'redirecting_purge_events' );
		}
	}

	/** @param array<string, array{interval: int, display: string}> $schedules */
	public static function addCronSchedules( array $schedules ): array {
		$schedules['redirecting_every_minute'] = [
			'interval' => 60,
			'display'  => __( 'Every Minute', 'redirecting' ),
		];
		return $schedules;
	}

	public static function purgeOldEvents(): void {
		global $wpdb;

		$settings      = get_option( 'redirecting_settings', [] );
		$retentionDays = max( 1, (int) ( $settings['event_retention_days'] ?? 90 ) );

		$wpdb->query(
			$wpdb->prepare(
				"DELETE FROM {$wpdb->prefix}redirecting_events WHERE occurred_at < DATE_SUB(NOW(), INTERVAL %d DAY)",
				$retentionDays
			)
		);
	}

	public static function deactivate(): void {
		wp_clear_scheduled_hook( 'redirecting_sync_events' );
		wp_clear_scheduled_hook( 'redirecting_purge_events' );
	}
}
