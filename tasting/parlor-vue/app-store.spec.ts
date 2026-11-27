import { createPinia, setActivePinia } from 'pinia';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { healthResponseSchema } from '@ivy/ledger';
import { ApiClientError, apiFetch } from '@parlor-vue/lib/api-client';
import { useAppStore } from '@parlor-vue/stores/app-store';

describe('parlor-vue', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('switches Kettle target in Pinia store', () => {
    const store = useAppStore();
    expect(store.kettleTarget).toBe('nest');
    expect(store.kettleBaseUrl).toContain(':3001');

    store.setKettleTarget('express');
    expect(store.kettleTarget).toBe('express');
    expect(store.kettleBaseUrl).toContain(':3002');
  });

  it('parses responses with Zod schema and throws ApiClientError on failure', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          status: 'ok',
          service: 'kettle-nest',
          timestamp: '2026-01-01T00:00:00.000Z',
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    );

    const health = await apiFetch('/health', { schema: healthResponseSchema });
    expect(health.service).toBe('kettle-nest');

    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(
        JSON.stringify({ statusCode: 404, message: 'Not found' }),
        { status: 404, headers: { 'Content-Type': 'application/json' } },
      ),
    );

    await expect(apiFetch('/api/users/missing')).rejects.toBeInstanceOf(
      ApiClientError,
    );
  });
});
