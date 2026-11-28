import { apiFetch } from '@/lib/api-client';
import { useAppStore } from '@/stores/app-store';
import {
  type CreateUserInput,
  healthResponseSchema,
  userItemResponseSchema,
  userListResponseSchema,
} from '@ivy/ledger';
import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query';
import { storeToRefs } from 'pinia';

export function useHealth() {
  const { kettleTarget } = storeToRefs(useAppStore());

  return useQuery({
    queryKey: ['health', kettleTarget],
    queryFn: () => apiFetch('/health', { schema: healthResponseSchema }),
  });
}

export function useUsers() {
  const { kettleTarget } = storeToRefs(useAppStore());

  return useQuery({
    queryKey: ['users', kettleTarget],
    queryFn: () => apiFetch('/api/users', { schema: userListResponseSchema }),
  });
}

export function useCreateUser() {
  const queryClient = useQueryClient();
  const { kettleTarget } = storeToRefs(useAppStore());

  return useMutation({
    mutationFn: (input: CreateUserInput) =>
      apiFetch('/api/users', {
        method: 'POST',
        body: JSON.stringify(input),
        schema: userItemResponseSchema,
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ['users', kettleTarget.value],
      });
    },
  });
}

export function useDeleteUser() {
  const queryClient = useQueryClient();
  const { kettleTarget } = storeToRefs(useAppStore());

  return useMutation({
    mutationFn: (id: string) =>
      apiFetch<void>(`/api/users/${id}`, {
        method: 'DELETE',
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ['users', kettleTarget.value],
      });
    },
  });
}
