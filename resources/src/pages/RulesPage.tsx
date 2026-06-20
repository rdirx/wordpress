import { useState, useMemo } from 'react';
import { useRules, useUpdateRule, useDeleteRule, useStats, type Rule } from '../api/rules';
import { useTopNotFound } from '../api/events';
import { RuleForm } from '../components/RuleForm';
import { EditDrawer } from '../components/EditDrawer';

interface Props {
  onViewAllEvents: () => void;
}

export function RulesPage({ onViewAllEvents }: Props) {
  const [page] = useState(1);
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [drawerRule, setDrawerRule] = useState<Rule | null>(null);
  const [prefillSrc, setPrefillSrc] = useState('');

  const { data, isLoading } = useRules(page);
  const { data: stats } = useStats();
  const { data: topNotFound } = useTopNotFound();
  const updateRule = useUpdateRule();
  const deleteRule = useDeleteRule();

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (data?.items ?? []).filter((r) => {
      const matchQ =
        !q ||
        r.source_url.toLowerCase().includes(q) ||
        (r.target_url ?? '').toLowerCase().includes(q);
      const matchT = filterType === 'all' || String(r.action_code) === filterType;
      return matchQ && matchT;
    });
  }, [data?.items, search, filterType]);

  function toggleStatus(rule: Rule) {
    updateRule.mutate({ id: rule.id, enabled: !rule.enabled });
  }

  function handleDelete(rule: Rule) {
    if (!confirm(`Delete redirect ${rule.source_url}?`)) return;
    deleteRule.mutate(rule.id);
  }

  function createFromNotFound(url: string) {
    setPrefillSrc(url);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <div>
      {/* Stats */}
      <div style={{ display: 'flex', gap: 14, marginBottom: 20 }}>
        <StatCard value={stats?.active ?? '—'} label="Active redirects" />
        <StatCard value={stats ? stats.hits_30d.toLocaleString() : '—'} label="Hits (30 days)" />
        <StatCard
          value={stats?.not_found ?? '—'}
          label="404s logged"
          valueColor="#b32d2e"
        />
        <StatCard value={stats ? stats.avg_per_day.toLocaleString() : '—'} label="Avg hits / day" />
      </div>

      {/* Add form */}
      <RuleForm
        prefillSrc={prefillSrc}
        onAdded={() => setPrefillSrc('')}
      />

      {/* Toolbar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search source or target…"
          style={{
            flex: 'none',
            width: 300,
            height: 32,
            border: '1px solid #8c8f94',
            borderRadius: 3,
            padding: '0 10px',
            fontSize: 13,
            color: '#2c3338',
            boxShadow: 'inset 0 1px 2px rgba(0,0,0,.07)',
            boxSizing: 'border-box',
          }}
        />
        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
          style={{
            flex: 'none',
            height: 32,
            border: '1px solid #8c8f94',
            borderRadius: 3,
            padding: '0 8px',
            fontSize: 13,
            color: '#2c3338',
            background: '#fff',
            cursor: 'pointer',
          }}
        >
          <option value="all">All types</option>
          <option value="301">301 only</option>
          <option value="302">302 only</option>
          <option value="307">307 only</option>
          <option value="308">308 only</option>
          <option value="410">410 only</option>
        </select>
        <div style={{ marginLeft: 'auto', fontSize: 13, color: '#646970' }}>
          {filtered.length} of {data?.total ?? 0} shown
        </div>
      </div>

      {/* Table */}
      <div
        style={{
          background: '#fff',
          border: '1px solid #c3c4c7',
          borderRadius: 3,
          overflow: 'hidden',
        }}
      >
        {/* Table header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            padding: '9px 14px',
            borderBottom: '1px solid #c3c4c7',
            fontSize: 12,
            fontWeight: 600,
            color: '#2c3338',
            textTransform: 'uppercase',
            letterSpacing: '.3px',
          }}
        >
          <div style={{ flex: 3 }}>Source</div>
          <div style={{ flex: 3 }}>Target</div>
          <div style={{ flex: 'none', width: 56 }}>Type</div>
          <div style={{ flex: 'none', width: 64 }}>Hits</div>
          <div style={{ flex: 'none', width: 96 }}>Last hit</div>
          <div style={{ flex: 'none', width: 96 }}>Status</div>
          <div style={{ flex: 'none', width: 104, textAlign: 'right' }}>Actions</div>
        </div>

        {isLoading && (
          <div style={{ padding: '20px 14px', color: '#646970', fontSize: 13 }}>Loading…</div>
        )}

        {!isLoading && filtered.length === 0 && (
          <div style={{ padding: '28px 14px', textAlign: 'center', color: '#646970', fontSize: 13 }}>
            No redirects match your search.
          </div>
        )}

        {filtered.map((rule, i) => (
          <div
            key={rule.id}
            style={{
              display: 'flex',
              alignItems: 'center',
              padding: '10px 14px',
              borderBottom: '1px solid #f0f0f1',
              fontSize: 13,
              background: i % 2 === 1 ? '#f9f9fa' : '#fff',
            }}
            onMouseEnter={(e) => ((e.currentTarget as HTMLDivElement).style.background = '#f0f6fc')}
            onMouseLeave={(e) =>
              ((e.currentTarget as HTMLDivElement).style.background =
                i % 2 === 1 ? '#f9f9fa' : '#fff')
            }
          >
            <div
              style={{
                flex: 3,
                fontFamily: 'ui-monospace,SFMono-Regular,Menlo,monospace',
                fontSize: 12,
                color: '#1d2327',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                paddingRight: 8,
              }}
              title={rule.source_url}
            >
              {rule.is_regex && (
                <span
                  style={{
                    fontSize: 10,
                    color: '#6757c2',
                    background: '#f0eeff',
                    borderRadius: 2,
                    padding: '1px 4px',
                    marginRight: 5,
                    fontFamily: 'sans-serif',
                  }}
                >
                  regex
                </span>
              )}
              {rule.source_url}
            </div>
            <div
              style={{
                flex: 3,
                fontFamily: 'ui-monospace,SFMono-Regular,Menlo,monospace',
                fontSize: 12,
                color: '#50575e',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                paddingRight: 8,
              }}
              title={rule.target_url ?? ''}
            >
              {rule.target_url ?? <span style={{ color: '#8c8f94' }}>—</span>}
            </div>
            <div style={{ flex: 'none', width: 56, color: '#50575e', fontSize: 13 }}>
              {rule.action_code}
            </div>
            <div style={{ flex: 'none', width: 64, color: '#50575e' }}>
              {rule.hits.toLocaleString()}
            </div>
            <div style={{ flex: 'none', width: 96, color: '#646970' }}>
              {rule.last_hit_at ? relativeTime(rule.last_hit_at) : '—'}
            </div>
            <div style={{ flex: 'none', width: 96 }}>
              <button
                type="button"
                onClick={() => toggleStatus(rule)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  background: 'none',
                  border: 'none',
                  padding: 0,
                  cursor: 'pointer',
                  fontSize: 12,
                  color: rule.enabled ? '#00853e' : '#8c8f94',
                }}
              >
                <span
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    background: rule.enabled ? '#00853e' : '#8c8f94',
                    flex: 'none',
                  }}
                />
                {rule.enabled ? 'Enabled' : 'Disabled'}
              </button>
            </div>
            <div
              style={{
                flex: 'none',
                width: 104,
                display: 'flex',
                gap: 12,
                justifyContent: 'flex-end',
              }}
            >
              <button
                type="button"
                onClick={() => setDrawerRule(rule)}
                style={{
                  background: 'none',
                  border: 'none',
                  padding: 0,
                  cursor: 'pointer',
                  fontSize: 13,
                  color: '#2271b1',
                }}
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => handleDelete(rule)}
                style={{
                  background: 'none',
                  border: 'none',
                  padding: 0,
                  cursor: 'pointer',
                  fontSize: 13,
                  color: '#b32d2e',
                }}
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Recent 404s */}
      <div
        style={{
          background: '#fff',
          border: '1px solid #c3c4c7',
          borderRadius: 3,
          marginTop: 26,
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            padding: '11px 16px',
            borderBottom: '1px solid #f0f0f1',
          }}
        >
          <div style={{ fontSize: 14, fontWeight: 600, color: '#1d2327' }}>Recent 404s</div>
          <button
            type="button"
            onClick={onViewAllEvents}
            style={{
              marginLeft: 'auto',
              background: 'none',
              border: 'none',
              fontSize: 13,
              color: '#2271b1',
              cursor: 'pointer',
              padding: 0,
            }}
          >
            View all →
          </button>
        </div>

        {!topNotFound || topNotFound.length === 0 ? (
          <div
            style={{ padding: '22px 16px', textAlign: 'center', color: '#646970', fontSize: 13 }}
          >
            No 404s logged. 🎉
          </div>
        ) : (
          topNotFound.map((n) => (
            <div
              key={n.source_url}
              style={{
                display: 'flex',
                alignItems: 'center',
                padding: '11px 16px',
                borderBottom: '1px solid #f0f0f1',
                fontSize: 13,
              }}
            >
              <div
                style={{
                  flex: 3,
                  fontFamily: 'ui-monospace,SFMono-Regular,Menlo,monospace',
                  fontSize: 12,
                  color: '#b32d2e',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  paddingRight: 8,
                }}
                title={n.source_url}
              >
                {n.source_url}
              </div>
              <div style={{ flex: 'none', width: 80, color: '#646970' }}>
                {n.hits} hits
              </div>
              <div style={{ flex: 'none', width: 100, color: '#646970' }}>
                {relativeTime(n.last_seen)}
              </div>
              <button
                type="button"
                onClick={() => createFromNotFound(n.source_url)}
                style={{
                  marginLeft: 'auto',
                  height: 28,
                  background: '#f6f7f7',
                  border: '1px solid #2271b1',
                  color: '#2271b1',
                  borderRadius: 3,
                  padding: '0 12px',
                  fontSize: 12,
                  cursor: 'pointer',
                }}
              >
                ＋ Create redirect
              </button>
            </div>
          ))
        )}
      </div>

      {/* Footer */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          marginTop: 24,
          paddingTop: 14,
          borderTop: '1px solid #dcdcde',
          fontSize: 12,
          color: '#646970',
        }}
      >
        <span style={{ fontStyle: 'italic' }}>Powered by</span>
        <a
          href="https://redirect.ing"
          target="_blank"
          rel="noopener noreferrer"
          style={{ display: 'inline-flex', alignItems: 'center', textDecoration: 'none' }}
        >
          <svg
            width="110"
            height="24"
            viewBox="0 0 220 48"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-label="redirect.ing"
          >
            <rect x="2" y="6" width="36" height="36" rx="8" fill="#F8F4EE" stroke="#111111" strokeWidth="2.2" />
            <line x1="10" y1="33" x2="29" y2="14" stroke="#111111" strokeWidth="2.6" strokeLinecap="round" />
            <path d="M22 14 L29 14 L29 21" stroke="#111111" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <circle cx="10" cy="33" r="2.6" fill="#E24819" />
            <text
              x="50"
              y="32"
              fontFamily="'Space Grotesk', system-ui, sans-serif"
              fontWeight="600"
              fontSize="26"
              letterSpacing="-0.7"
              fill="#111111"
            >
              redirect<tspan fill="#E24819">.ing</tspan>
            </text>
          </svg>
        </a>
      </div>

      {/* Slide-over drawer */}
      {drawerRule && (
        <EditDrawer
          rule={drawerRule}
          onClose={() => setDrawerRule(null)}
        />
      )}
    </div>
  );
}

function StatCard({
  value,
  label,
  valueColor = '#1d2327',
}: {
  value: string | number;
  label: string;
  valueColor?: string;
}) {
  return (
    <div
      style={{
        flex: 1,
        background: '#fff',
        border: '1px solid #c3c4c7',
        borderRadius: 3,
        padding: '14px 16px',
      }}
    >
      <div style={{ fontSize: 28, fontWeight: 600, color: valueColor, lineHeight: 1.1 }}>
        {value}
      </div>
      <div style={{ fontSize: 13, color: '#646970', marginTop: 2 }}>{label}</div>
    </div>
  );
}

function relativeTime(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return `${Math.floor(days / 7)}w ago`;
}
