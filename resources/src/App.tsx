import { useState } from 'react';
import { RulesPage } from './pages/RulesPage';
import { EventsPage } from './pages/EventsPage';
import { SettingsPage } from './pages/SettingsPage';

type Tab = 'rules' | 'events' | 'settings';

const TABS: { id: Tab; label: string }[] = [
  { id: 'rules', label: 'Rules' },
  { id: 'events', label: 'Events' },
  { id: 'settings', label: 'Settings' },
];

export function App() {
  const [tab, setTab] = useState<Tab>('rules');

  return (
    <div className="py-6 max-w-5xl">
      <h1 className="text-2xl font-semibold mb-6">Redirecting</h1>

      <div className="flex gap-1 mb-6 border-b border-gray-200">
        {TABS.map(({ id, label }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px transition-colors ${
              tab === id
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'rules' && <RulesPage />}
      {tab === 'events' && <EventsPage />}
      {tab === 'settings' && <SettingsPage />}
    </div>
  );
}
