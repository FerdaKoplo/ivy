import type { ApiError } from '@ivy/ledger';
import type { ZodSchema } from 'zod';
import { useAppStore } from '../stores/app-store';

export class ApiClientError extends Error {
  constructor(
    public readonly statusCode: number,
    message: string,
    public readonly issues?: ApiError['issues'],
  ) {
    super(message);
    this.name = 'ApiClientError';
  }
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit & { schema?: ZodSchema<T> } = {},
): Promise<T> {
  const { schema, headers, ...init } = options;
  const baseUrl = useAppStore.getState().getKettleBaseUrl();

  const response = await fetch(`${baseUrl}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...headers,
    },
  });

  if (response.status === 204) {
    return undefined as T;
  }

  const json: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    const err = json as Partial<ApiError> | null;
    throw new ApiClientError(
      err?.statusCode ?? response.status,
      err?.message ?? response.statusText,
      err?.issues,
    );
  }

  return schema ? schema.parse(json) : (json as T);
}
