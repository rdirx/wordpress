import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from './client';

export interface Rule {
  id: number;
  source_url: string;
  is_regex: boolean;
  action_type: 'redirect' | 'error';
  action_code: number;
  target_url: string | null;
  enabled: boolean;
  match_flags: {
    ignore_qs?: boolean;
    apply_when?: 'any' | 'logged_in' | 'logged_out';
    referrer?: string;
    [key: string]: unknown;
  };
  hits: number;
  last_hit_at: string | null;
}

export interface RulesPage {
  items: Rule[];
  total: number;
  page: number;
  per_page: number;
}

export interface RuleInput {
  source_url: string;
  is_regex?: boolean;
  action_type: 'redirect' | 'error';
  action_code: number;
  target_url?: string;
  title?: string;
  ignore_qs?: boolean;
  apply_when?: 'any' | 'logged_in' | 'logged_out';
  referrer?: string;
  match_flags?: Record<string, unknown>;
}

export interface Stats {
  active: number;
  hits_30d: number;
  not_found: number;
  avg_per_day: number;
}

export function useStats() {
  return useQuery({
    queryKey: ['stats'],
    queryFn: () => apiFetch<Stats>('stats'),
  });
}

export function useRules(page = 1) {
  return useQuery({
    queryKey: ['rules', page],
    queryFn: () => apiFetch<RulesPage>(`rules?page=${page}`),
  });
}

export function useCreateRule() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: RuleInput) =>
      apiFetch<Rule>('rules', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['rules'] }),
  });
}

export function useUpdateRule() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...data }: Partial<RuleInput> & { id: number }) =>
      apiFetch<Rule>(`rules/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['rules'] }),
  });
}

export function useDeleteRule() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) =>
      apiFetch<void>(`rules/${id}`, { method: 'DELETE' }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['rules'] }),
  });
}

export function useBulkRules() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      ids,
      action,
    }: {
      ids: number[];
      action: 'enable' | 'disable' | 'delete';
    }) =>
      apiFetch<{ success: boolean }>('rules/bulk', {
        method: 'POST',
        body: JSON.stringify({ ids, action }),
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['rules'] }),
  });
}
