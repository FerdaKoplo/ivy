import { get } from 'svelte/store';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { healthResponseSchema } from '@ivy/ledger';
import { ApiClientError, apiFetch } from '@parlor-svelte/lib/api-client';
import {
  getKettleBaseUrl,
  kettleBaseUrl,
  kettleTarget,
  setKettleTarget,
} from '@parlor-svelte/stores/app-store';

describe('parlor-svelte', () => {
  afterEach(() => {
    setKettleTarget('nest');
    vi.restoreAllMocks();
  });

  it('switches Kettle target in Svelte store', () => {
    expect(get(kettleTarget)).toBe('nest');
    expect(get(kettleBaseUrl)).toContain(':3001');

    setKettleTarget('express');
    expect(get(kettleTarget)).toBe('express');
    expect(getKettleBaseUrl()).toContain(':3002');
  });

  it('parses responses with Zod schema and throws ApiClientError on failure', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          status: 'ok',
          service: 'kettle-express',
          timestamp: '2026-01-01T00:00:00.000Z',
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    );

    const health = await apiFetch('/health', { schema: healthResponseSchema });
    expect(health.service).toBe('kettle-express');

    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(
        JSON.stringify({ statusCode: 500, message: 'Server error' }),
        { status: 500, headers: { 'Content-Type': 'application/json' } },
      ),
    );

    await expect(apiFetch('/api/users')).rejects.toBeInstanceOf(ApiClientError);
  });
});
