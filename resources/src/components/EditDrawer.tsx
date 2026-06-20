import { useState, useEffect } from 'react';
import { useUpdateRule, useDeleteRule, type Rule } from '../api/rules';

interface Props {
  rule: Rule;
  onClose: () => void;
}

export function EditDrawer({ rule, onClose }: Props) {
  const updateRule = useUpdateRule();
  const deleteRule = useDeleteRule();

  const [src, setSrc] = useState(rule.source_url);
  const [dst, setDst] = useState(rule.target_url ?? '');
  const [code, setCode] = useState(String(rule.action_code));
  const [enabled, setEnabled] = useState(rule.enabled);
  const [isRegex, setIsRegex] = useState(rule.is_regex);
  const [ignoreQs, setIgnoreQs] = useState(rule.match_flags.ignore_qs ?? false);
  const [applyWhen, setApplyWhen] = useState<'any' | 'logged_in' | 'logged_out'>(
    rule.match_flags.apply_when ?? 'any',
  );
  const [referrer, setReferrer] = useState(rule.match_flags.referrer ?? '');

  useEffect(() => {
    setSrc(rule.source_url);
    setDst(rule.target_url ?? '');
    setCode(String(rule.action_code));
    setEnabled(rule.enabled);
    setIsRegex(rule.is_regex);
    setIgnoreQs(rule.match_flags.ignore_qs ?? false);
    setApplyWhen(rule.match_flags.apply_when ?? 'any');
    setReferrer(rule.match_flags.referrer ?? '');
  }, [rule]);

  function handleSave() {
    updateRule.mutate(
      {
        id: rule.id,
        source_url: src,
        target_url: dst || undefined,
        action_code: Number(code),
        enabled,
        is_regex: isRegex,
        ignore_qs: ignoreQs,
        apply_when: applyWhen,
        referrer,
      },
      { onSuccess: onClose },
    );
  }

  function handleDelete() {
    if (!confirm('Delete this redirect?')) return;
    deleteRule.mutate(rule.id, { onSuccess: onClose });
  }

  const isPending = updateRule.isPending || deleteRule.isPending;

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 50 }}>
      <div
        onClick={onClose}
        style={{ position: 'absolute', inset: 0, background: 'rgba(29,35,39,.45)' }}
      />
      <div
        style={{
          position: 'absolute',
          top: 0,
          right: 0,
          height: '100%',
          width: 480,
          background: '#fff',
          boxShadow: '-4px 0 24px rgba(0,0,0,.25)',
          display: 'flex',
          flexDirection: 'column',
          fontFamily: '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",sans-serif',
          fontSize: 13,
          color: '#3c434a',
        }}
      >
        {/* Header */}
        <div
          style={{
            flex: 'none',
            display: 'flex',
            alignItems: 'center',
            padding: '16px 22px',
            borderBottom: '1px solid #e0e0e2',
          }}
        >
          <div>
            <div style={{ fontSize: 12, color: '#8c8f94' }}>Edit redirect</div>
            <div
              style={{
                fontFamily: 'ui-monospace,SFMono-Regular,Menlo,monospace',
                fontSize: 15,
                color: '#1d2327',
              }}
            >
              {rule.source_url}
            </div>
          </div>
          <button
            onClick={onClose}
            style={{
              marginLeft: 'auto',
              background: 'none',
              border: 'none',
              fontSize: 19,
              color: '#646970',
              cursor: 'pointer',
              padding: '0 2px',
            }}
          >
            ✕
          </button>
        </div>

        {/* Body */}
        <div style={{ flex: 1, overflow: 'auto', padding: '20px 22px' }}>
          <label style={{ display: 'block', fontSize: 13, color: '#50575e', marginBottom: 4 }}>
            Source URL
          </label>
          <input
            type="text"
            value={src}
            onChange={(e) => setSrc(e.target.value)}
            style={inputStyle}
          />

          <label
            style={{ display: 'block', fontSize: 13, color: '#50575e', marginBottom: 4, marginTop: 16 }}
          >
            Target URL
          </label>
          <input
            type="text"
            value={dst}
            onChange={(e) => setDst(e.target.value)}
            style={inputStyle}
          />

          <div style={{ display: 'flex', gap: 14, marginTop: 16, marginBottom: 18 }}>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', fontSize: 13, color: '#50575e', marginBottom: 4 }}>
                Type
              </label>
              <select
                value={code}
                onChange={(e) => setCode(e.target.value)}
                style={{ ...inputStyle, cursor: 'pointer' }}
              >
                <option value="301">301 — Permanent</option>
                <option value="302">302 — Found</option>
                <option value="307">307 — Temporary</option>
                <option value="308">308 — Permanent (POST)</option>
                <option value="410">410 — Gone</option>
              </select>
            </div>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', fontSize: 13, color: '#50575e', marginBottom: 4 }}>
                Status
              </label>
              <button
                type="button"
                onClick={() => setEnabled((v) => !v)}
                style={{
                  width: '100%',
                  height: 36,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  background: '#fff',
                  border: '1px solid #8c8f94',
                  borderRadius: 3,
                  padding: '0 10px',
                  cursor: 'pointer',
                  fontSize: 13,
                  color: '#2c3338',
                }}
              >
                <span
                  style={{
                    width: 36,
                    height: 20,
                    background: enabled ? '#2271b1' : '#c3c4c7',
                    borderRadius: 10,
                    position: 'relative',
                    flex: 'none',
                    transition: 'background .15s',
                  }}
                >
                  <span
                    style={{
                      position: 'absolute',
                      top: 2,
                      left: enabled ? 18 : 2,
                      width: 16,
                      height: 16,
                      background: '#fff',
                      borderRadius: '50%',
                      boxShadow: '0 1px 2px rgba(0,0,0,.3)',
                      transition: 'left .15s',
                    }}
                  />
                </span>
                {enabled ? 'Enabled' : 'Disabled'}
              </button>
            </div>
          </div>

          <div
            style={{ fontSize: 13, fontWeight: 600, color: '#1d2327', margin: '4px 0 10px' }}
          >
            Conditions
          </div>
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
              fontSize: 13,
              color: '#50575e',
              marginBottom: 20,
            }}
          >
            <label style={{ display: 'flex', alignItems: 'center', gap: 7, cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={isRegex}
                onChange={(e) => setIsRegex(e.target.checked)}
                style={{ margin: 0 }}
              />
              Regex match
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 7, cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={ignoreQs}
                onChange={(e) => setIgnoreQs(e.target.checked)}
                style={{ margin: 0 }}
              />
              Ignore query string
            </label>
            <div>
              <div style={{ fontSize: 12, color: '#646970', margin: '2px 0 4px' }}>
                Apply only when…
              </div>
              <select
                value={applyWhen}
                onChange={(e) =>
                  setApplyWhen(e.target.value as 'any' | 'logged_in' | 'logged_out')
                }
                style={{ ...inputStyle, height: 34, cursor: 'pointer' }}
              >
                <option value="any">Any visitor</option>
                <option value="logged_in">Logged-in users</option>
                <option value="logged_out">Logged-out users</option>
              </select>
            </div>
            <div>
              <div style={{ fontSize: 12, color: '#646970', margin: '2px 0 4px' }}>
                Referrer matches
              </div>
              <input
                type="text"
                value={referrer}
                onChange={(e) => setReferrer(e.target.value)}
                placeholder="(optional)"
                style={{
                  ...inputStyle,
                  height: 34,
                  fontFamily: 'ui-monospace,SFMono-Regular,Menlo,monospace',
                  fontSize: 12,
                }}
              />
            </div>
          </div>

          {/* Stats panel */}
          <div
            style={{ fontSize: 13, fontWeight: 600, color: '#1d2327', margin: '4px 0 10px' }}
          >
            This redirect
          </div>
          <div
            style={{
              background: '#f6f7f7',
              border: '1px solid #e0e0e2',
              borderRadius: 3,
              padding: '14px 16px',
            }}
          >
            <div style={{ display: 'flex', gap: 24 }}>
              <div>
                <div style={{ fontSize: 21, fontWeight: 600, color: '#1d2327' }}>
                  {rule.hits.toLocaleString()}
                </div>
                <div style={{ fontSize: 12, color: '#646970' }}>Total hits</div>
              </div>
              <div>
                <div style={{ fontSize: 21, fontWeight: 600, color: '#1d2327' }}>
                  {rule.last_hit_at ? relativeTime(rule.last_hit_at) : '—'}
                </div>
                <div style={{ fontSize: 12, color: '#646970' }}>Last hit</div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div
          style={{
            flex: 'none',
            display: 'flex',
            alignItems: 'center',
            padding: '14px 22px',
            borderTop: '1px solid #e0e0e2',
          }}
        >
          <button
            type="button"
            onClick={handleDelete}
            disabled={isPending}
            style={{
              background: 'none',
              border: 'none',
              color: '#b32d2e',
              fontSize: 13,
              cursor: 'pointer',
              padding: 0,
            }}
          >
            Delete redirect
          </button>
          <div style={{ marginLeft: 'auto', display: 'flex', gap: 10 }}>
            <button
              type="button"
              onClick={onClose}
              style={{
                height: 34,
                background: '#f6f7f7',
                border: '1px solid #8c8f94',
                color: '#50575e',
                borderRadius: 3,
                padding: '0 16px',
                fontSize: 13,
                cursor: 'pointer',
              }}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={isPending}
              style={{
                height: 34,
                background: '#2271b1',
                border: '1px solid #2271b1',
                color: '#fff',
                borderRadius: 3,
                padding: '0 20px',
                fontSize: 13,
                fontWeight: 500,
                cursor: 'pointer',
                opacity: isPending ? 0.6 : 1,
              }}
            >
              {isPending ? 'Saving…' : 'Save changes'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

const inputStyle: React.CSSProperties = {
  width: '100%',
  height: 36,
  border: '1px solid #8c8f94',
  borderRadius: 3,
  padding: '0 10px',
  fontSize: 13,
  color: '#2c3338',
  boxShadow: 'inset 0 1px 2px rgba(0,0,0,.07)',
  boxSizing: 'border-box',
  background: '#fff',
};

function relativeTime(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return `${Math.floor(days / 7)}w ago`;
}
