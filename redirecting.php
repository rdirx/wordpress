<?php
/**
 * Plugin Name: Redirecting
 * Plugin URI: https://redirect.ing/wordpress-plugin/
 * Description: Lightweight redirect management with event streaming and webhook sync.
 * Version: 1.1.0
 * Requires at least: 6.0
 * Requires PHP: 8.1
 * Author: Redirecting
 * Author URI: https://github.com/rdirx
 * License: GPL-2.0-or-later
 * Text Domain: redirecting
 */

declare(strict_types=1);

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

require_once __DIR__ . '/vendor/autoload.php';

use Redirecting\Database\Installer;
use Redirecting\Plugin;

register_activation_hook( __FILE__, [ Installer::class, 'activate' ] );
register_deactivation_hook( __FILE__, [ Plugin::class, 'deactivate' ] );

add_action(
	'plugins_loaded',
	static function () use ( &$redirectingPlugin ) {
		$redirectingPlugin = new Plugin( __FILE__ );
		$redirectingPlugin->boot();
	},
	1
);
