import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from './client';

export interface Settings {
  webhook_url: string;
  webhook_secret: string;
  log_404s: boolean;
  anonymize_ips: boolean;
  event_retention_days: number;
}

export function useSettings() {
  return useQuery({
    queryKey: ['settings'],
    queryFn: () => apiFetch<Settings>('settings'),
  });
}

export function useUpdateSettings() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<Settings>) =>
      apiFetch<Settings>('settings', {
        method: 'PUT',
        body: JSON.stringify(data),
      }),
    onSuccess: (data) => qc.setQueryData(['settings'], data),
  });
}
