<?php

declare(strict_types=1);

namespace Redirecting\Database;

final class Schema {
	public static function rules( string $prefix ): string {
		$table = $prefix . 'redirecting_rules';
		return "CREATE TABLE $table (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  source_url VARCHAR(2048) NOT NULL,
  is_regex TINYINT(1) NOT NULL DEFAULT 0,
  match_flags LONGTEXT,
  action_type VARCHAR(20) NOT NULL,
  action_code SMALLINT UNSIGNED NOT NULL,
  action_data LONGTEXT,
  title VARCHAR(255),
  enabled TINYINT(1) NOT NULL DEFAULT 1,
  hits BIGINT UNSIGNED NOT NULL DEFAULT 0,
  last_hit_at DATETIME,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY  (id),
  KEY idx_enabled_regex (enabled,is_regex),
  KEY idx_source_url (source_url(191)),
  KEY idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;";
	}

	public static function events( string $prefix ): string {
		$table = $prefix . 'redirecting_events';
		return "CREATE TABLE $table (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  event_type VARCHAR(20) NOT NULL,
  rule_id BIGINT UNSIGNED,
  source_url VARCHAR(2048) NOT NULL,
  target_url VARCHAR(2048),
  http_code SMALLINT UNSIGNED,
  referrer VARCHAR(2048),
  user_agent VARCHAR(512),
  ip VARCHAR(45),
  occurred_at DATETIME NOT NULL,
  synced_at DATETIME,
  PRIMARY KEY  (id),
  KEY idx_synced_at (synced_at),
  KEY idx_occurred_at (occurred_at),
  KEY idx_event_type (event_type),
  KEY idx_rule_id (rule_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;";
	}
}
