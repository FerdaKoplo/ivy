import { afterEach, describe, expect, it, vi } from 'vitest';
import { healthResponseSchema } from '@ivy/ledger';
import { ApiClientError, apiFetch } from '@parlor-react/lib/api-client';
import { useAppStore } from '@parlor-react/stores/app-store';

describe('parlor-react', () => {
  afterEach(() => {
    useAppStore.getState().setKettleTarget('nest');
    vi.restoreAllMocks();
  });

  it('switches Kettle target in Zustand store', () => {
    expect(useAppStore.getState().kettleTarget).toBe('nest');
    expect(useAppStore.getState().getKettleBaseUrl()).toContain(':3001');

    useAppStore.getState().setKettleTarget('express');
    expect(useAppStore.getState().kettleTarget).toBe('express');
    expect(useAppStore.getState().getKettleBaseUrl()).toContain(':3002');
  });

  it('parses responses with Zod schema and surfaces ApiClientError', async () => {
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
        JSON.stringify({ statusCode: 400, message: 'Validation failed' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } },
      ),
    );

    await expect(apiFetch('/api/users')).rejects.toBeInstanceOf(ApiClientError);
  });
});
