import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from './client';

export interface RedirectEvent {
  id: number;
  event_type: 'redirect' | '404';
  rule_id: number | null;
  source_url: string;
  target_url: string | null;
  http_code: number | null;
  referrer: string | null;
  user_agent: string | null;
  ip: string | null;
  occurred_at: string;
  synced_at: string | null;
}

export interface EventsPage {
  items: RedirectEvent[];
  total: number;
  page: number;
  per_page: number;
}

export function useEvents(page = 1, type?: string) {
  const params = new URLSearchParams({ page: String(page) });
  if (type) params.set('type', type);

  return useQuery({
    queryKey: ['events', page, type],
    queryFn: () => apiFetch<EventsPage>(`events?${params}`),
  });
}

export function useClearEvents() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (type?: string) => {
      const params = type ? `?type=${type}` : '';
      return apiFetch<{ success: boolean }>(`events${params}`, {
        method: 'DELETE',
      });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['events'] }),
  });
}

export function useSyncEvents() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () =>
      apiFetch<{ success: boolean }>('events/sync', { method: 'POST' }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['events'] }),
  });
}

export interface TopNotFound {
  source_url: string;
  hits: number;
  last_seen: string;
}

export function useTopNotFound() {
  return useQuery({
    queryKey: ['top-not-found'],
    queryFn: () => apiFetch<TopNotFound[]>('events/top-404s'),
  });
}
