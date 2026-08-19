interface RequestOptions<TReq> {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  body?: TReq;
  idempotencyKey?: string;
}

export async function apiClient<TReq, TRes>(
  url: string,
  options: RequestOptions<TReq> = {},
): Promise<TRes> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (options.idempotencyKey) {
    headers['Idempotency-Key'] = options.idempotencyKey;
  }

  const res = await fetch(url, {
    method: options.method ?? 'GET',
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error(err.message ?? 'API error');
  }

  return res.json() as Promise<TRes>;
}

export function generateIdempotencyKey(): string {
  // Prefer the built-in UUID generator when available (modern browsers / Node).
  // This is cryptographically strong and avoids collisions under concurrency.
  try {
    const rnd = (globalThis as any)?.crypto?.randomUUID?.();
    if (typeof rnd === 'string' && rnd.length > 0) return rnd;
  } catch (e) {
    // ignore and fall back
  }

  // Fallback: include timestamp + high-entropy random string.
  return `${Date.now()}-${Math.random().toString(36).slice(2)}-${Math.floor(
    (typeof performance !== 'undefined' && performance.now)
      ? performance.now()
      : Math.random() * 1e9,
  ).toString(36)}`;
}
