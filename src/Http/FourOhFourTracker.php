<?php

declare(strict_types=1);

namespace Redirecting\Http;

use Redirecting\Events\EventQueue;
use Redirecting\Models\Event;

final class FourOhFourTracker {
	public function __construct( private readonly EventQueue $queue ) {}

	public function track(): void {
		if ( ! is_404() ) {
			return;
		}

		$settings = get_option( 'redirecting_settings', [] );
		if ( ! (bool) ( $settings['log_404s'] ?? true ) ) {
			return;
		}

		$requestUri = $_SERVER['REQUEST_URI'] ?? '';
		$event      = Event::forNotFound( $requestUri );
		$queue      = $this->queue;

		add_action( 'shutdown', static fn() => $queue->push( $event ) );
	}
}
