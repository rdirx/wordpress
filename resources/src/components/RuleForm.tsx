import { useState, useEffect } from 'react';
import { useCreateRule } from '../api/rules';

interface Props {
  prefillSrc?: string;
  onAdded?: () => void;
}

export function RuleForm({ prefillSrc, onAdded }: Props) {
  const createRule = useCreateRule();
  const [src, setSrc] = useState(prefillSrc ?? '');
  const [dst, setDst] = useState('');
  const [code, setCode] = useState('301');
  const [isRegex, setIsRegex] = useState(false);
  const [ignoreQs, setIgnoreQs] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (prefillSrc) {
      setSrc(prefillSrc);
    }
  }, [prefillSrc]);

  function handleAdd() {
    if (!src.trim() || !dst.trim()) {
      setNotice('Enter both a source and a target URL.');
      return;
    }
    setNotice(null);
    createRule.mutate(
      {
        source_url: src.trim(),
        target_url: dst.trim(),
        action_type: 'redirect',
        action_code: Number(code),
        is_regex: isRegex,
        ignore_qs: ignoreQs,
      },
      {
        onSuccess: () => {
          setSrc('');
          setDst('');
          setCode('301');
          setIsRegex(false);
          setIgnoreQs(false);
          onAdded?.();
        },
        onError: () => setNotice('Failed to add redirect.'),
      },
    );
  }

  return (
    <div
      style={{
        background: '#fff',
        border: '1px solid #c3c4c7',
        borderRadius: 3,
        marginBottom: 22,
      }}
    >
      <div
        style={{
          padding: '11px 16px',
          borderBottom: '1px solid #f0f0f1',
          fontSize: 14,
          fontWeight: 600,
          color: '#1d2327',
        }}
      >
        Add new redirect
      </div>
      <div style={{ padding: 16 }}>
        {notice && (
          <div
            style={{
              background: '#fcf0f1',
              border: '1px solid #f0b8b8',
              borderLeft: '4px solid #b32d2e',
              borderRadius: 2,
              padding: '8px 12px',
              marginBottom: 12,
              fontSize: 13,
              color: '#1d2327',
            }}
          >
            {notice}
          </div>
        )}
        <div style={{ display: 'flex', gap: 12, alignItems: 'flex-end' }}>
          <div style={{ flex: 1 }}>
            <label style={{ display: 'block', fontSize: 12, color: '#646970', marginBottom: 4 }}>
              Source URL
            </label>
            <input
              type="text"
              value={src}
              onChange={(e) => setSrc(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
              placeholder="/old-path"
              style={monoInputStyle}
            />
          </div>
          <div style={{ flex: 'none', paddingBottom: 7, color: '#646970', fontSize: 16 }}>→</div>
          <div style={{ flex: 1 }}>
            <label style={{ display: 'block', fontSize: 12, color: '#646970', marginBottom: 4 }}>
              Target URL
            </label>
            <input
              type="text"
              value={dst}
              onChange={(e) => setDst(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
              placeholder="/new-path or https://…"
              style={monoInputStyle}
            />
          </div>
          <div style={{ flex: 'none', width: 130 }}>
            <label style={{ display: 'block', fontSize: 12, color: '#646970', marginBottom: 4 }}>
              Type
            </label>
            <select
              value={code}
              onChange={(e) => setCode(e.target.value)}
              style={{
                width: '100%',
                height: 32,
                border: '1px solid #8c8f94',
                borderRadius: 3,
                padding: '0 6px',
                fontSize: 13,
                color: '#2c3338',
                background: '#fff',
                cursor: 'pointer',
              }}
            >
              <option value="301">301 Permanent</option>
              <option value="302">302 Found</option>
              <option value="307">307 Temporary</option>
              <option value="308">308 Permanent</option>
              <option value="410">410 Gone</option>
            </select>
          </div>
          <button
            type="button"
            onClick={handleAdd}
            disabled={createRule.isPending}
            style={{
              flex: 'none',
              height: 32,
              background: '#2271b1',
              border: '1px solid #2271b1',
              color: '#fff',
              borderRadius: 3,
              padding: '0 16px',
              fontSize: 13,
              fontWeight: 500,
              cursor: 'pointer',
              opacity: createRule.isPending ? 0.6 : 1,
            }}
          >
            {createRule.isPending ? 'Adding…' : 'Add redirect'}
          </button>
        </div>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 20,
            marginTop: 13,
            fontSize: 13,
            color: '#50575e',
          }}
        >
          <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={isRegex}
              onChange={(e) => setIsRegex(e.target.checked)}
              style={{ margin: 0 }}
            />
            Regex match
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={ignoreQs}
              onChange={(e) => setIgnoreQs(e.target.checked)}
              style={{ margin: 0 }}
            />
            Ignore query string
          </label>
          <span style={{ color: '#646970', fontSize: 13 }}>
            ▸ Advanced conditions available in Edit
          </span>
        </div>
      </div>
    </div>
  );
}

const monoInputStyle: React.CSSProperties = {
  width: '100%',
  height: 32,
  border: '1px solid #8c8f94',
  borderRadius: 3,
  padding: '0 9px',
  fontSize: 13,
  fontFamily: 'ui-monospace,SFMono-Regular,Menlo,monospace',
  color: '#2c3338',
  boxShadow: 'inset 0 1px 2px rgba(0,0,0,.07)',
  boxSizing: 'border-box',
};
