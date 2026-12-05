import 'server-only';

import { cookies } from 'next/headers';

// Server components call the backend directly (no rewrite) to skip an extra network hop
export const API_URL =
  process.env.API_URL ||
  `http://${process.env.NEXT_PUBLIC_BACKEND_HOSTNAME || 'localhost'}:${process.env.NEXT_PUBLIC_BACKEND_PORT || 8080}`;

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

interface ServerFetchOptions {
  /** Cache lifetime in seconds (ISR). false = no cache. */
  revalidate?: number | false;
  tags?: string[];
  /** Send the current user's auth cookie */
  auth?: boolean;
}

export async function serverFetch<T>(
  path: string,
  { revalidate = 60, tags, auth = false }: ServerFetchOptions = {},
): Promise<T> {
  const headers: Record<string, string> = { accept: 'application/json' };

  // All server requests share one IP: the internal key exempts them from the backend rate limit
  if (process.env.API_INTERNAL_KEY) headers['x-internal-key'] = process.env.API_INTERNAL_KEY;

  if (auth) {
    headers.cookie = (await cookies()).toString();
  }

  const res = await fetch(`${API_URL}/api/v1/${path.replace(/^\//, '')}`, {
    headers,
    ...(auth || revalidate === false
      ? { cache: 'no-store' as const }
      : { next: { revalidate, tags } }),
  });

  if (!res.ok) {
    throw new ApiError(res.status, `API ${path} trả về ${res.status}`);
  }

  return res.json() as Promise<T>;
}

/** Returns null on 404 instead of throwing (for detail pages) */
export async function serverFetchOrNull<T>(
  path: string,
  options?: ServerFetchOptions,
): Promise<T | null> {
  try {
    return await serverFetch<T>(path, options);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}
