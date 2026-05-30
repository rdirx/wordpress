<?php

declare(strict_types=1);

namespace Redirecting\Models;

use Redirecting\Enums\EventType;

final class Event {
	public function __construct(
		public readonly EventType         $eventType,
		public readonly ?int              $ruleId,
		public readonly string            $sourceUrl,
		public readonly ?string           $targetUrl,
		public readonly ?int              $httpCode,
		public readonly ?string           $referrer,
		public readonly ?string           $userAgent,
		public readonly ?string           $ip,
		public readonly \DateTimeImmutable $occurredAt,
	) {}

	public static function forRedirect( Rule $rule, string $sourceUrl, string $resolvedTarget ): self {
		return new self(
			eventType: EventType::Redirect,
			ruleId: $rule->id,
			sourceUrl: $sourceUrl,
			targetUrl: $resolvedTarget,
			httpCode: $rule->actionCode->value,
			referrer: isset( $_SERVER['HTTP_REFERER'] ) ? substr( $_SERVER['HTTP_REFERER'], 0, 2048 ) : null,
			userAgent: isset( $_SERVER['HTTP_USER_AGENT'] ) ? substr( $_SERVER['HTTP_USER_AGENT'], 0, 512 ) : null,
			ip: $_SERVER['REMOTE_ADDR'] ?? null,
			occurredAt: new \DateTimeImmutable(),
		);
	}

	public static function forNotFound( string $sourceUrl ): self {
		return new self(
			eventType: EventType::NotFound,
			ruleId: null,
			sourceUrl: $sourceUrl,
			targetUrl: null,
			httpCode: 404,
			referrer: isset( $_SERVER['HTTP_REFERER'] ) ? substr( $_SERVER['HTTP_REFERER'], 0, 2048 ) : null,
			userAgent: isset( $_SERVER['HTTP_USER_AGENT'] ) ? substr( $_SERVER['HTTP_USER_AGENT'], 0, 512 ) : null,
			ip: $_SERVER['REMOTE_ADDR'] ?? null,
			occurredAt: new \DateTimeImmutable(),
		);
	}
}
