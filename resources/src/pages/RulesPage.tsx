import { useState } from 'react';
import {
  useRules,
  useCreateRule,
  useUpdateRule,
  useDeleteRule,
  useBulkRules,
  type Rule,
} from '../api/rules';
import { RuleForm } from '../components/RuleForm';

export function RulesPage() {
  const [page, setPage] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Rule | null>(null);
  const [selected, setSelected] = useState<number[]>([]);

  const { data, isLoading, error } = useRules(page);
  const createRule = useCreateRule();
  const updateRule = useUpdateRule();
  const deleteRule = useDeleteRule();
  const bulkRules = useBulkRules();

  const totalPages = data ? Math.ceil(data.total / data.per_page) : 1;

  function toggleSelect(id: number) {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  }

  function toggleAll() {
    const ids = data?.items.map((r) => r.id) ?? [];
    setSelected((prev) => (prev.length === ids.length ? [] : ids));
  }

  if (isLoading) return <p className="p-4 text-gray-500">Loading…</p>;
  if (error) return <p className="p-4 text-red-600">Failed to load rules.</p>;

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold">Redirect Rules</h2>
        <button
          onClick={() => { setEditing(null); setShowForm(true); }}
          className="px-3 py-1.5 text-sm text-white bg-blue-600 rounded hover:bg-blue-700"
        >
          + Add Rule
        </button>
      </div>

      {showForm && (
        <div className="mb-6 p-4 border border-gray-200 rounded bg-gray-50">
          <h3 className="text-sm font-semibold mb-3">
            {editing ? 'Edit Rule' : 'New Rule'}
          </h3>
          <RuleForm
            initial={editing ?? undefined}
            isPending={createRule.isPending || updateRule.isPending}
            onCancel={() => { setShowForm(false); setEditing(null); }}
            onSubmit={(data) => {
              if (editing) {
                updateRule.mutate({ id: editing.id, ...data }, {
                  onSuccess: () => { setShowForm(false); setEditing(null); },
                });
              } else {
                createRule.mutate(data, {
                  onSuccess: () => setShowForm(false),
                });
              }
            }}
          />
        </div>
      )}

      {selected.length > 0 && (
        <div className="flex gap-2 mb-3">
          <span className="text-sm text-gray-600">{selected.length} selected</span>
          <button
            onClick={() => bulkRules.mutate({ ids: selected, action: 'enable' }, { onSuccess: () => setSelected([]) })}
            className="text-xs px-2 py-1 border rounded hover:bg-gray-50"
          >Enable</button>
          <button
            onClick={() => bulkRules.mutate({ ids: selected, action: 'disable' }, { onSuccess: () => setSelected([]) })}
            className="text-xs px-2 py-1 border rounded hover:bg-gray-50"
          >Disable</button>
          <button
            onClick={() => { if (confirm('Delete selected rules?')) bulkRules.mutate({ ids: selected, action: 'delete' }, { onSuccess: () => setSelected([]) }); }}
            className="text-xs px-2 py-1 border border-red-300 text-red-600 rounded hover:bg-red-50"
          >Delete</button>
        </div>
      )}

      <table className="w-full text-sm border-collapse">
        <thead>
          <tr className="border-b border-gray-200 text-left text-gray-500">
            <th className="pb-2 w-8">
              <input type="checkbox" onChange={toggleAll} checked={selected.length === (data?.items.length ?? 0) && selected.length > 0} />
            </th>
            <th className="pb-2">Source</th>
            <th className="pb-2">Target</th>
            <th className="pb-2 w-16">Code</th>
            <th className="pb-2 w-20">Status</th>
            <th className="pb-2 w-24"></th>
          </tr>
        </thead>
        <tbody>
          {data?.items.map((rule) => (
            <tr key={rule.id} className="border-b border-gray-100 hover:bg-gray-50">
              <td className="py-2">
                <input type="checkbox" checked={selected.includes(rule.id)} onChange={() => toggleSelect(rule.id)} />
              </td>
              <td className="py-2 font-mono text-xs max-w-xs truncate">
                {rule.is_regex && <span className="text-purple-600 mr-1 text-xs">regex</span>}
                {rule.source_url}
              </td>
              <td className="py-2 text-xs text-gray-600 max-w-xs truncate">
                {rule.target_url ?? <span className="text-gray-400">—</span>}
              </td>
              <td className="py-2 text-xs">{rule.action_code}</td>
              <td className="py-2">
                <span className={`inline-block text-xs px-1.5 py-0.5 rounded ${rule.enabled ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                  {rule.enabled ? 'active' : 'disabled'}
                </span>
              </td>
              <td className="py-2 text-right">
                <button
                  onClick={() => { setEditing(rule); setShowForm(true); }}
                  className="text-blue-600 hover:underline text-xs mr-2"
                >Edit</button>
                <button
                  onClick={() => { if (confirm('Delete this rule?')) deleteRule.mutate(rule.id); }}
                  className="text-red-500 hover:underline text-xs"
                >Delete</button>
              </td>
            </tr>
          ))}
          {data?.items.length === 0 && (
            <tr><td colSpan={6} className="py-8 text-center text-gray-400">No redirect rules yet.</td></tr>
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
