<?php

declare(strict_types=1);

namespace Redirecting\Matching;

use Redirecting\Models\Rule;

final class Matcher {
	public function __construct( private readonly UrlNormalizer $normalizer ) {}

	public function match( string $requestUri ): ?Rule {
		$normalized = $this->normalizer->normalize( $requestUri );

		$rule = $this->matchExact( $normalized, $requestUri );
		if ( $rule !== null ) {
			return $rule;
		}

		return $this->matchRegex( $requestUri );
	}

	private function matchExact( string $normalizedUrl, string $requestUri ): ?Rule {
		global $wpdb;

		$table = $wpdb->prefix . 'redirecting_rules';
		$rows  = $wpdb->get_results(
			$wpdb->prepare(
				"SELECT * FROM {$table} WHERE is_regex = 0 AND enabled = 1 AND LOWER(source_url) = %s",
				$normalizedUrl
			),
			ARRAY_A
		);

		foreach ( $rows as $row ) {
			$rule = Rule::fromRow( $row );
			if ( $this->passesConditions( $rule, $requestUri ) ) {
				return $rule;
			}

			// If ignore_qs is set, also try matching without query string
			if ( ! empty( $rule->matchFlags['ignore_qs'] ) ) {
				$withoutQs = strtok( $normalizedUrl, '?' );
				if ( $withoutQs !== false && $withoutQs !== $normalizedUrl ) {
					$rows2 = $wpdb->get_results(
						$wpdb->prepare(
							"SELECT * FROM {$table} WHERE is_regex = 0 AND enabled = 1 AND LOWER(source_url) = %s",
							$withoutQs
						),
						ARRAY_A
					);
					foreach ( $rows2 as $row2 ) {
						$rule2 = Rule::fromRow( $row2 );
						if ( ! empty( $rule2->matchFlags['ignore_qs'] ) && $this->passesConditions( $rule2, $requestUri ) ) {
							return $rule2;
						}
					}
				}
			}
		}

		return null;
	}

	private function matchRegex( string $requestUri ): ?Rule {
		global $wpdb;

		$table = $wpdb->prefix . 'redirecting_rules';
		$rows  = $wpdb->get_results(
			"SELECT * FROM {$table} WHERE is_regex = 1 AND enabled = 1 ORDER BY created_at ASC",
			ARRAY_A
		);

		foreach ( $rows as $row ) {
			$rule    = Rule::fromRow( $row );
			$subject = ! empty( $rule->matchFlags['ignore_qs'] ) ? strtok( $requestUri, '?' ) : $requestUri;
			$pattern = '@' . $row['source_url'] . '@i';
			// phpcs:ignore WordPress.PHP.NoSilencedErrors.Discouraged
			if ( @preg_match( $pattern, $subject ) && $this->passesConditions( $rule, $requestUri ) ) {
				return $rule;
			}
		}

		return null;
	}

	private function passesConditions( Rule $rule, string $requestUri ): bool {
		$flags = $rule->matchFlags;

		$applyWhen = $flags['apply_when'] ?? 'any';
		if ( $applyWhen === 'logged_in' && ! is_user_logged_in() ) {
			return false;
		}
		if ( $applyWhen === 'logged_out' && is_user_logged_in() ) {
			return false;
		}

		$referrerPattern = $flags['referrer'] ?? '';
		if ( $referrerPattern !== '' ) {
			// phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized
			$referrer = $_SERVER['HTTP_REFERER'] ?? '';
			if ( stripos( $referrer, $referrerPattern ) === false ) {
				return false;
			}
		}

		return true;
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
