<?php

declare(strict_types=1);

namespace Redirecting\Http;

use Redirecting\Enums\ActionType;
use Redirecting\Events\EventQueue;
use Redirecting\Matching\Matcher;
use Redirecting\Models\Event;

final class RequestHandler {
	public function __construct(
		private readonly Matcher    $matcher,
		private readonly EventQueue $queue,
	) {}

	public function handle(): void {
		$requestUri = $_SERVER['REQUEST_URI'] ?? '';

		if ( $this->shouldSkip( $requestUri ) ) {
			return;
		}

		$rule = $this->matcher->match( $requestUri );
		if ( $rule === null || $rule->actionType !== ActionType::Redirect ) {
			return;
		}

		$resolvedTarget = $this->matcher->resolveTarget( $rule, $requestUri );
		$event          = Event::forRedirect( $rule, $requestUri, $resolvedTarget );
		$ruleId         = $rule->id;
		$queue          = $this->queue;

		// Deferred: runs after response is sent (PHP shutdown fires even after exit)
		add_action(
			'shutdown',
			static function () use ( $event, $ruleId, $queue ) {
				$queue->push( $event );
				global $wpdb;
				$wpdb->query(
					$wpdb->prepare(
						"UPDATE {$wpdb->prefix}redirecting_rules SET hits = hits + 1, last_hit_at = NOW() WHERE id = %d",
						$ruleId
					)
				);
			}
		);

		header( 'Location: ' . esc_url_raw( $resolvedTarget ), true, $rule->actionCode->value );
		exit;
	}

	private function shouldSkip( string $uri ): bool {
		return str_contains( $uri, '/wp-admin/' )
			|| str_contains( $uri, '/wp-json/' )
			|| str_contains( $uri, '/wp-login.php' );
	}
}
