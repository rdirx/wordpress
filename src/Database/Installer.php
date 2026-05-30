<?php

declare(strict_types=1);

namespace Redirecting\Database;

final class Installer {
	private const DB_VERSION = '1.0.2';
	private const DB_VERSION_OPTION = 'redirecting_db_version';

	public static function activate(): void {
		self::runMigrations();

		if ( ! wp_next_scheduled( 'redirecting_sync_events' ) ) {
			wp_schedule_event( time(), 'redirecting_every_minute', 'redirecting_sync_events' );
		}
	}

	public static function maybeUpgrade(): void {
		if ( get_option( self::DB_VERSION_OPTION ) !== self::DB_VERSION ) {
			self::runMigrations();
		}
	}

	private static function runMigrations(): void {
		global $wpdb;

		require_once ABSPATH . 'wp-admin/includes/upgrade.php';

		dbDelta( Schema::rules( $wpdb->prefix ) );
		dbDelta( Schema::events( $wpdb->prefix ) );

		update_option( self::DB_VERSION_OPTION, self::DB_VERSION );
	}
}
