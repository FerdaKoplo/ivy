import { apiFetch } from '@/lib/api-client';
import { kettleTarget } from '@/stores/app-store';
import {
  type CreateUserInput,
  healthResponseSchema,
  userItemResponseSchema,
  userListResponseSchema,
} from '@ivy/ledger';
import { createMutation, createQuery, useQueryClient } from '@tanstack/svelte-query';
import { derived, get } from 'svelte/store';

export function createHealthQuery() {
  return createQuery(
    derived(kettleTarget, ($target) => ({
      queryKey: ['health', $target],
      queryFn: () => apiFetch('/health', { schema: healthResponseSchema }),
    })),
  );
}

export function createUsersQuery() {
  return createQuery(
    derived(kettleTarget, ($target) => ({
      queryKey: ['users', $target],
      queryFn: () => apiFetch('/api/users', { schema: userListResponseSchema }),
    })),
  );
}

export function createCreateUserMutation() {
  const queryClient = useQueryClient();

  return createMutation({
    mutationFn: (input: CreateUserInput) =>
      apiFetch('/api/users', {
        method: 'POST',
        body: JSON.stringify(input),
        schema: userItemResponseSchema,
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ['users', get(kettleTarget)],
      });
    },
  });
}

export function createDeleteUserMutation() {
  const queryClient = useQueryClient();

  return createMutation({
    mutationFn: (id: string) =>
      apiFetch<void>(`/api/users/${id}`, {
        method: 'DELETE',
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ['users', get(kettleTarget)],
      });
    },
  });
}
