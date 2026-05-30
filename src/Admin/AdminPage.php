<?php

declare(strict_types=1);

namespace Redirecting\Admin;

final class AdminPage {
	public function __construct( private readonly string $pluginFile ) {}

	public function register(): void {
		add_management_page(
			__( 'Redirecting', 'redirecting' ),
			__( 'Redirecting', 'redirecting' ),
			'manage_options',
			'redirecting',
			[ $this, 'render' ]
		);

		add_action( 'admin_enqueue_scripts', [ $this, 'enqueueAssets' ] );
	}

	public function render(): void {
		echo '<div id="redirecting-app" class="redirecting-wrap"></div>';
	}

	public function enqueueAssets( string $hookSuffix ): void {
		if ( $hookSuffix !== 'tools_page_redirecting' ) {
			return;
		}

		$buildDir = plugin_dir_path( $this->pluginFile ) . 'build/';
		$buildUrl = plugin_dir_url( $this->pluginFile ) . 'build/';

		$manifestPath = $buildDir . '.vite/manifest.json';
		if ( ! file_exists( $manifestPath ) ) {
			// phpcs:ignore WordPress.PHP.DevelopmentFunctions.error_log_trigger_error
			trigger_error( 'Redirecting: build/manifest.json not found. Run `npm run build`.', E_USER_NOTICE );
			return;
		}

		$manifest  = json_decode( (string) file_get_contents( $manifestPath ), true );
		$mainEntry = $manifest['src/main.tsx'] ?? null;

		if ( $mainEntry === null ) {
			return;
		}

		wp_enqueue_script(
			'redirecting-app',
			$buildUrl . $mainEntry['file'],
			[],
			null,
			true
		);

		foreach ( $mainEntry['css'] ?? [] as $cssFile ) {
			wp_enqueue_style( 'redirecting-app', $buildUrl . $cssFile );
		}

		wp_localize_script(
			'redirecting-app',
			'redirectingConfig',
			[
				'restUrl' => rest_url( 'redirecting/v1/' ),
				'nonce'   => wp_create_nonce( 'wp_rest' ),
			]
		);
	}
}
