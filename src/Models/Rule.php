<?php

declare(strict_types=1);

namespace Redirecting\Models;

use Redirecting\Enums\ActionType;
use Redirecting\Enums\HttpCode;

final class Rule {
	public function __construct(
		public readonly int        $id,
		public readonly string     $sourceUrl,
		public readonly bool       $isRegex,
		public readonly ActionType $actionType,
		public readonly HttpCode   $actionCode,
		public readonly ?string    $targetUrl,
		public readonly bool       $enabled,
		public readonly array      $matchFlags,
		public readonly int        $hits,
		public readonly ?string    $lastHitAt,
	) {}

	/** @param array<string, mixed> $row */
	public static function fromRow( array $row ): self {
		$matchFlags = json_decode( $row['match_flags'] ?? '{}', true ) ?? [];
		$actionData = json_decode( $row['action_data'] ?? '{}', true ) ?? [];

		return new self(
			id: (int) $row['id'],
			sourceUrl: (string) $row['source_url'],
			isRegex: (bool) $row['is_regex'],
			actionType: ActionType::from( (string) $row['action_type'] ),
			actionCode: HttpCode::from( (int) $row['action_code'] ),
			targetUrl: $actionData['target'] ?? null,
			enabled: (bool) $row['enabled'],
			matchFlags: is_array( $matchFlags ) ? $matchFlags : [],
			hits: (int) ( $row['hits'] ?? 0 ),
			lastHitAt: $row['last_hit_at'] ?? null,
		);
	}

	/** @return array<string, mixed> */
	public function toArray(): array {
		return [
			'id'          => $this->id,
			'source_url'  => $this->sourceUrl,
			'is_regex'    => $this->isRegex,
			'action_type' => $this->actionType->value,
			'action_code' => $this->actionCode->value,
			'target_url'  => $this->targetUrl,
			'enabled'     => $this->enabled,
			'match_flags' => $this->matchFlags,
			'hits'        => $this->hits,
			'last_hit_at' => $this->lastHitAt,
		];
	}
}
