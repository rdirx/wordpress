<?php

declare(strict_types=1);

namespace Redirecting\Matching;

final class UrlNormalizer {
	/**
	 * @param array<string, mixed> $flags
	 */
	public function normalize( string $url, array $flags = [] ): string {
		$parts = parse_url( $url );
		$path  = $parts['path'] ?? '/';

		$path = strtolower( rawurldecode( $path ) );

		$ignoreTrailing = $flags['trailing'] ?? false;
		if ( $ignoreTrailing ) {
			$path = rtrim( $path, '/' ) ?: '/';
		}

		$queryMode = $flags['query'] ?? 'ignore';
		if ( $queryMode === 'ignore' || empty( $parts['query'] ) ) {
			return $path;
		}

		parse_str( $parts['query'], $params );
		ksort( $params );

		return $path . '?' . http_build_query( $params );
	}
}
