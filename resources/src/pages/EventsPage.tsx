import { useState } from 'react';
import { useEvents, useClearEvents, useSyncEvents } from '../api/events';

const TYPE_LABELS: Record<string, string> = {
  redirect: 'Redirect',
  '404': '404',
};

export function EventsPage() {
  const [page, setPage] = useState(1);
  const [typeFilter, setTypeFilter] = useState<string | undefined>();

  const { data, isLoading, error } = useEvents(page, typeFilter);
  const clearEvents = useClearEvents();
  const syncEvents = useSyncEvents();

  const totalPages = data ? Math.ceil(data.total / data.per_page) : 1;

  if (isLoading) return <p className="p-4 text-gray-500">Loading…</p>;
  if (error) return <p className="p-4 text-red-600">Failed to load events.</p>;

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold">
          Events
          {data && <span className="ml-2 text-sm text-gray-400">({data.total} total)</span>}
        </h2>
        <div className="flex items-center gap-2">
          <select
            value={typeFilter ?? ''}
            onChange={(e) => { setTypeFilter(e.target.value || undefined); setPage(1); }}
            className="text-sm border border-gray-300 rounded px-2 py-1"
          >
            <option value="">All types</option>
            <option value="redirect">Redirects</option>
            <option value="404">404s</option>
          </select>
          <button
            onClick={() => syncEvents.mutate()}
            disabled={syncEvents.isPending}
            className="text-sm px-3 py-1.5 border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50"
          >
            {syncEvents.isPending ? 'Syncing…' : 'Sync Now'}
          </button>
          <button
            onClick={() => { if (confirm('Clear all events?')) clearEvents.mutate(typeFilter); }}
            className="text-sm px-3 py-1.5 border border-red-200 text-red-600 rounded hover:bg-red-50"
          >
            Clear
          </button>
        </div>
      </div>

      <table className="w-full text-sm border-collapse">
        <thead>
          <tr className="border-b border-gray-200 text-left text-gray-500">
            <th className="pb-2 w-20">Type</th>
            <th className="pb-2">Source</th>
            <th className="pb-2">Target</th>
            <th className="pb-2 w-16">Code</th>
            <th className="pb-2 w-16">Synced</th>
            <th className="pb-2 w-36">When</th>
          </tr>
        </thead>
        <tbody>
          {data?.items.map((event) => (
            <tr key={event.id} className="border-b border-gray-100 hover:bg-gray-50">
              <td className="py-1.5">
                <span className={`inline-block text-xs px-1.5 py-0.5 rounded ${event.event_type === 'redirect' ? 'bg-blue-100 text-blue-700' : 'bg-orange-100 text-orange-700'}`}>
                  {TYPE_LABELS[event.event_type] ?? event.event_type}
                </span>
              </td>
              <td className="py-1.5 font-mono text-xs max-w-xs truncate">{event.source_url}</td>
              <td className="py-1.5 text-xs text-gray-600 max-w-xs truncate">
                {event.target_url ?? <span className="text-gray-400">—</span>}
              </td>
              <td className="py-1.5 text-xs">{event.http_code ?? '—'}</td>
              <td className="py-1.5 text-xs">
                {event.synced_at
                  ? <span className="text-green-600">✓</span>
                  : <span className="text-gray-400">—</span>}
              </td>
              <td className="py-1.5 text-xs text-gray-500">
                {new Date(event.occurred_at).toLocaleString()}
              </td>
            </tr>
          ))}
          {data?.items.length === 0 && (
            <tr><td colSpan={6} className="py-8 text-center text-gray-400">No events recorded yet.</td></tr>
          )}
        </tbody>
      </table>

      {totalPages > 1 && (
        <div className="flex items-center gap-2 mt-4">
          <button disabled={page <= 1} onClick={() => setPage(page - 1)} className="text-sm px-2 py-1 border rounded disabled:opacity-40">←</button>
          <span className="text-sm text-gray-600">Page {page} of {totalPages}</span>
          <button disabled={page >= totalPages} onClick={() => setPage(page + 1)} className="text-sm px-2 py-1 border rounded disabled:opacity-40">→</button>
        </div>
      )}
    </div>
  );
}
