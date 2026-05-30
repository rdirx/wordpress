<?php

declare(strict_types=1);

namespace Redirecting\Matching;

use Redirecting\Models\Rule;

final class Matcher {
	public function __construct( private readonly UrlNormalizer $normalizer ) {}

	public function match( string $requestUri ): ?Rule {
		$normalized = $this->normalizer->normalize( $requestUri );

		$rule = $this->matchExact( $normalized );
		if ( $rule !== null ) {
			return $rule;
		}

		return $this->matchRegex( $requestUri );
	}

	private function matchExact( string $normalizedUrl ): ?Rule {
		global $wpdb;

		$table = $wpdb->prefix . 'redirecting_rules';
		$row   = $wpdb->get_row(
			$wpdb->prepare(
				"SELECT * FROM {$table} WHERE is_regex = 0 AND enabled = 1 AND LOWER(source_url) = %s LIMIT 1",
				$normalizedUrl
			),
			ARRAY_A
		);

		return $row ? Rule::fromRow( $row ) : null;
	}

	private function matchRegex( string $requestUri ): ?Rule {
		global $wpdb;

		$table = $wpdb->prefix . 'redirecting_rules';
		$rows  = $wpdb->get_results(
			"SELECT * FROM {$table} WHERE is_regex = 1 AND enabled = 1 ORDER BY created_at ASC",
			ARRAY_A
		);

		foreach ( $rows as $row ) {
			$pattern = '@' . $row['source_url'] . '@i';
			// phpcs:ignore WordPress.PHP.NoSilencedErrors.Discouraged
			if ( @preg_match( $pattern, $requestUri ) ) {
				return Rule::fromRow( $row );
			}
		}

		return null;
	}

	public function resolveTarget( Rule $rule, string $requestUri ): string {
		if ( ! $rule->isRegex || $rule->targetUrl === null ) {
			return $rule->targetUrl ?? '';
		}

		$pattern  = '@' . $rule->sourceUrl . '@i';
		$resolved = @preg_replace( $pattern, $rule->targetUrl, $requestUri );

		return $resolved ?? $rule->targetUrl;
	}
}
