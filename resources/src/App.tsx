import { useState } from 'react';
import { RulesPage } from './pages/RulesPage';
import { EventsPage } from './pages/EventsPage';
import { SettingsPage } from './pages/SettingsPage';

type Tab = 'rules' | 'events' | 'settings';

const TABS: { id: Tab; label: string }[] = [
  { id: 'rules', label: 'Redirects' },
  { id: 'events', label: 'Events' },
  { id: 'settings', label: 'Settings' },
];

export function App() {
  const [tab, setTab] = useState<Tab>('rules');

  return (
    <div style={{ fontFamily: '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",sans-serif', fontSize: 13, color: '#3c434a' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
        <h1 style={{ fontSize: 23, fontWeight: 400, color: '#1d2327', margin: 0 }}>Redirects</h1>
        <span
          style={{
            fontSize: 12,
            color: '#646970',
            border: '1px solid #c3c4c7',
            borderRadius: 10,
            padding: '1px 9px',
          }}
        >
          v1.0
        </span>
      </div>
      <p style={{ margin: '0 0 16px', color: '#646970', fontSize: 13 }}>
        Manage URL redirects and monitor 404 errors across your site.
      </p>

      <div
        style={{
          display: 'flex',
          gap: 0,
          marginBottom: 20,
          borderBottom: '1px solid #c3c4c7',
        }}
      >
        {TABS.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            style={{
              padding: '7px 14px',
              fontSize: 13,
              fontWeight: tab === id ? 600 : 400,
              color: tab === id ? '#2271b1' : '#50575e',
              background: 'none',
              border: 'none',
              borderBottom: tab === id ? '2px solid #2271b1' : '2px solid transparent',
              marginBottom: -1,
              cursor: 'pointer',
            }}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'rules' && <RulesPage onViewAllEvents={() => setTab('events')} />}
      {tab === 'events' && <EventsPage />}
      {tab === 'settings' && <SettingsPage />}
    </div>
  );
}
