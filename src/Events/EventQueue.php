<?php

declare(strict_types=1);

namespace Redirecting\Events;

use Redirecting\Models\Event;

final class EventQueue {
	public function push( Event $event ): void {
		global $wpdb;

		$settings    = get_option( 'redirecting_settings', [] );
		$anonymizeIp = (bool) ( $settings['anonymize_ips'] ?? false );

		$wpdb->insert(
			$wpdb->prefix . 'redirecting_events',
			[
				'event_type'  => $event->eventType->value,
				'rule_id'     => $event->ruleId,
				'source_url'  => $event->sourceUrl,
				'target_url'  => $event->targetUrl,
				'http_code'   => $event->httpCode,
				'referrer'    => $event->referrer,
				'user_agent'  => $event->userAgent,
				'ip'          => $anonymizeIp ? $this->anonymizeIp( $event->ip ) : $event->ip,
				'occurred_at' => $event->occurredAt->format( 'Y-m-d H:i:s' ),
			],
			[ '%s', '%d', '%s', '%s', '%d', '%s', '%s', '%s', '%s' ]
		);
	}

	private function anonymizeIp( ?string $ip ): ?string {
		if ( $ip === null ) {
			return null;
		}
		if ( str_contains( $ip, ':' ) ) {
			// IPv6: zero the last group
			$pos = strrpos( $ip, ':' );
			return $pos !== false ? substr( $ip, 0, $pos + 1 ) . '0' : $ip;
		}
		// IPv4: zero the last octet
		return preg_replace( '/\.\d+$/', '.0', $ip ) ?? $ip;
	}
}
