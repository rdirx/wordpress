declare const redirectingConfig: {
  restUrl: string;
  nonce: string;
};

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

function buildUrl(path: string): string {
  const [pathname, search] = path.split('?') as [string, string | undefined];
  const base = new URL(redirectingConfig.restUrl);

  if (base.searchParams.has('rest_route')) {
    const current = base.searchParams.get('rest_route')!;
    base.searchParams.set('rest_route', current.replace(/\/$/, '') + '/' + pathname);
  } else {
    base.pathname = base.pathname.replace(/\/$/, '') + '/' + pathname;
  }

  if (search) {
    new URLSearchParams(search).forEach((val, key) => base.searchParams.set(key, val));
  }

  return base.toString();
}

export async function apiFetch<T>(
  path: string,
  options?: RequestInit,
): Promise<T> {
  const response = await fetch(buildUrl(path), {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'X-WP-Nonce': redirectingConfig.nonce,
      ...options?.headers,
    },
  });

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new ApiError(
      response.status,
      (body as { message?: string }).message ?? `HTTP ${response.status}`,
    );
  }

  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}
