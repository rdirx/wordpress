import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import type { Rule, RuleInput } from '../api/rules';

const schema = z
  .object({
    source_url: z.string().min(1, 'Source URL is required').startsWith('/'),
    is_regex: z.boolean().default(false),
    action_type: z.enum(['redirect', 'error']),
    action_code: z.coerce.number().int(),
    target_url: z.string().optional(),
    title: z.string().optional(),
  })
  .refine(
    (v) =>
      v.action_type !== 'redirect' || (v.target_url && v.target_url.length > 0),
    { message: 'Target URL is required for redirect actions', path: ['target_url'] },
  );

type FormValues = z.infer<typeof schema>;

interface Props {
  initial?: Rule;
  onSubmit: (data: RuleInput) => void;
  onCancel: () => void;
  isPending?: boolean;
}

const REDIRECT_CODES = [301, 302, 307, 308];
const ERROR_CODES = [404, 410];

export function RuleForm({ initial, onSubmit, onCancel, isPending }: Props) {
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      source_url: initial?.source_url ?? '',
      is_regex: initial?.is_regex ?? false,
      action_type: initial?.action_type ?? 'redirect',
      action_code: initial?.action_code ?? 301,
      target_url: initial?.target_url ?? '',
      title: '',
    },
  });

  const actionType = watch('action_type');
  const codes = actionType === 'redirect' ? REDIRECT_CODES : ERROR_CODES;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Source URL
        </label>
        <input
          {...register('source_url')}
          type="text"
          placeholder="/old-path"
          className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        {errors.source_url && (
          <p className="text-red-500 text-xs mt-1">{errors.source_url.message}</p>
        )}
        <label className="flex items-center gap-2 mt-2 text-sm text-gray-600">
          <input type="checkbox" {...register('is_regex')} />
          Treat as regular expression
        </label>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Action</label>
          <select
            {...register('action_type')}
            className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
          >
            <option value="redirect">Redirect</option>
            <option value="error">Error</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            HTTP Code
          </label>
          <select
            {...register('action_code')}
            className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
          >
            {codes.map((code) => (
              <option key={code} value={code}>
                {code}
              </option>
            ))}
          </select>
        </div>
      </div>

      {actionType === 'redirect' && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Target URL
          </label>
          <input
            {...register('target_url')}
            type="text"
            placeholder="https://example.com/new-path or /new-path"
            className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          {errors.target_url && (
            <p className="text-red-500 text-xs mt-1">{errors.target_url.message}</p>
          )}
        </div>
      )}

      <div className="flex justify-end gap-3 pt-2">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 text-sm text-gray-700 border border-gray-300 rounded hover:bg-gray-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isPending}
          className="px-4 py-2 text-sm text-white bg-blue-600 rounded hover:bg-blue-700 disabled:opacity-50"
        >
          {isPending ? 'Saving…' : initial ? 'Update Rule' : 'Add Rule'}
        </button>
      </div>
    </form>
  );
}
