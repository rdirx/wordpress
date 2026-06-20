# Redirecting

A WordPress redirect management plugin with an event-stream–first design. Every redirect hit and every 404 is recorded as an event and can be synced to an external webhook — PostHog, n8n, Slack, or anything that accepts HTTP POST.

## Requirements

- PHP 8.1+
- WordPress 6.0+
- MySQL 5.7+ or MariaDB 10.2+ (required for JSON column support)

## Installation

1. Download the latest zip from [Releases](https://github.com/rdirx/wordpress/releases)
2. In WordPress admin go to **Plugins → Add New → Upload Plugin**
3. Upload the zip and activate

## Usage

Go to **Tools → Redirecting** after activation.

### Redirect rules

Each rule has a source URL, an action (redirect or error), and an HTTP code. Source URLs can be plain paths (`/old-page`) or PCRE regular expressions (`/blog/(.*)`). Regex targets support capture group substitution (`/news/$1`).

**Match conditions** (configurable per rule via Edit):

| Condition | Values | Effect |
|-----------|--------|--------|
| `ignore_qs` | true / false | Match the path even when the request has a query string |
| `apply_when` | `any`, `logged_in`, `logged_out` | Only fire the redirect for the specified visitor state |
| `referrer` | string | Only fire when `HTTP_REFERER` contains this substring |

Supported redirect codes: **301** (permanent), **302** (found), **307** (temporary), **308** (permanent, preserves method), **410** (gone).

### Events

Every matched redirect and every 404 is stored as an event with the source URL, target URL, HTTP code, referrer, user agent, IP, and timestamp. Events are visible in the **Events** tab and can be synced to an external webhook.

### Webhook sync

Set a webhook URL in **Settings**. Events are batched (up to 100 at a time) and POSTed as JSON. Each request is signed with HMAC-SHA256:

```
X-Redirecting-Signature: sha256=<hex>
```

The secret is the webhook secret you set in settings. Payload shape:

```json
{
  "events": [
    {
      "id": 1,
      "event_type": "redirect",
      "rule_id": 4,
      "source_url": "/old",
      "target_url": "/new",
      "http_code": 301,
      "referrer": "https://example.com",
      "user_agent": "Mozilla/5.0...",
      "ip": "1.2.3.4",
      "occurred_at": "2025-01-01 12:00:00",
      "synced_at": null
    }
  ]
}
```

`event_type` is either `redirect` or `404`. For 404 events, `rule_id` and `target_url` are null.

Sync runs automatically once per minute via WP-Cron, or can be triggered manually from the Events tab.

### Privacy & retention

| Setting | Default | Description |
|---------|---------|-------------|
| Track 404 errors | on | Log 404 events (disable to stop recording them) |
| Anonymize IPs | off | Zero the last IPv4 octet / last IPv6 group before storing |
| Event retention | 90 days | Events older than this are purged daily |

## REST API

All endpoints are under `/wp-json/redirecting/v1/` and require `manage_options` capability with a `wp_rest` nonce.

| Method | Path | Description |
|--------|------|-------------|
| GET | `/rules` | List rules |
| POST | `/rules` | Create rule |
| PUT | `/rules/{id}` | Update rule |
| DELETE | `/rules/{id}` | Delete rule |
| POST | `/rules/bulk` | Bulk enable/disable/delete |
| GET | `/events` | List events (filter by `type`, `since`) |
| DELETE | `/events` | Clear events |
| POST | `/events/sync` | Trigger webhook sync |
| GET | `/settings` | Get settings |
| PUT | `/settings` | Update settings |
| GET | `/stats` | Summary counts (active rules, 30-day hits, 404 total, avg/day) |
| GET | `/events/top-404s` | Top 5 most-recently-seen 404 URLs with hit counts |

## Development

```bash
composer install
npm install
npm run build
```

`npm run dev` watches and rebuilds the frontend on changes.

The PHP backend uses PSR-4 autoloading (`src/` → `Redirecting\` namespace). The frontend is React 18 + TypeScript + TanStack Query, built with Vite.

## License

GPL-2.0-or-later. See [LICENSE](LICENSE).
