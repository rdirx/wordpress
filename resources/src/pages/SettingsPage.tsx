import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useSettings, useUpdateSettings, type Settings } from '../api/settings';

const schema = z.object({
  webhook_url: z.string(),
  webhook_secret: z.string(),
  log_404s: z.boolean(),
  anonymize_ips: z.boolean(),
  event_retention_days: z.coerce.number().int().min(1).max(365),
});

type FormValues = z.infer<typeof schema>;

export function SettingsPage() {
  const { data, isLoading } = useSettings();
  const updateSettings = useUpdateSettings();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      webhook_url: '',
      webhook_secret: '',
      log_404s: true,
      anonymize_ips: false,
      event_retention_days: 90,
    },
  });

  useEffect(() => {
    if (data) reset(data as FormValues);
  }, [data, reset]);

  function onSubmit(values: FormValues) {
    updateSettings.mutate(values as Partial<Settings>);
  }

  if (isLoading) return <p className="p-4 text-gray-500">Loading…</p>;

  return (
    <div className="max-w-xl">
      <h2 className="text-lg font-semibold mb-4">Settings</h2>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <section>
          <h3 className="text-sm font-semibold text-gray-700 mb-3">Webhook Sync</h3>
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Webhook URL
              </label>
              <input
                {...register('webhook_url')}
                type="url"
                placeholder="https://your-endpoint.com/hook"
                className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
              />
              <p className="text-xs text-gray-500 mt-1">
                Events are POSTed here as JSON batches, signed with HMAC-SHA256.
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Webhook Secret
              </label>
              <input
                {...register('webhook_secret')}
                type="password"
                placeholder="Leave unchanged to keep current secret"
                className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
              />
            </div>
          </div>
        </section>

        <section>
          <h3 className="text-sm font-semibold text-gray-700 mb-3">Privacy</h3>
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" {...register('log_404s')} />
              Track 404 errors
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" {...register('anonymize_ips')} />
              Anonymize IP addresses
            </label>
          </div>
        </section>

        <section>
          <h3 className="text-sm font-semibold text-gray-700 mb-3">Retention</h3>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Keep events for (days)
            </label>
            <input
              {...register('event_retention_days')}
              type="number"
              min={1}
              max={365}
              className="w-32 border border-gray-300 rounded px-3 py-2 text-sm"
            />
            {errors.event_retention_days && (
              <p className="text-red-500 text-xs mt-1">{errors.event_retention_days.message}</p>
            )}
          </div>
        </section>

        <div className="flex items-center gap-3">
          <button
            type="submit"
            disabled={!isDirty || updateSettings.isPending}
            className="px-4 py-2 text-sm text-white bg-blue-600 rounded hover:bg-blue-700 disabled:opacity-50"
          >
            {updateSettings.isPending ? 'Saving…' : 'Save Settings'}
          </button>
          {updateSettings.isSuccess && (
            <span className="text-sm text-green-600">Saved.</span>
          )}
        </div>
      </form>
    </div>
  );
}
