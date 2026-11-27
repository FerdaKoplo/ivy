import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  healthResponseSchema,
  userItemResponseSchema,
  userListResponseSchema,
  type CreateUserInput,
} from '@ivy/ledger';
import { apiFetch } from '@/lib/api-client';
import { useAppStore } from '@/stores/app-store';

export function useHealth() {
  const kettleTarget = useAppStore((state) => state.kettleTarget);

  return useQuery({
    queryKey: ['health', kettleTarget],
    queryFn: () => apiFetch('/health', { schema: healthResponseSchema }),
  });
}

export function useUsers() {
  const kettleTarget = useAppStore((state) => state.kettleTarget);

  return useQuery({
    queryKey: ['users', kettleTarget],
    queryFn: () => apiFetch('/api/users', { schema: userListResponseSchema }),
  });
}

export function useCreateUser() {
  const queryClient = useQueryClient();
  const kettleTarget = useAppStore((state) => state.kettleTarget);

  return useMutation({
    mutationFn: (input: CreateUserInput) =>
      apiFetch('/api/users', {
        method: 'POST',
        body: JSON.stringify(input),
        schema: userItemResponseSchema,
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['users', kettleTarget] });
    },
  });
}

export function useDeleteUser() {
  const queryClient = useQueryClient();
  const kettleTarget = useAppStore((state) => state.kettleTarget);

  return useMutation({
    mutationFn: (id: string) =>
      apiFetch<void>(`/api/users/${id}`, {
        method: 'DELETE',
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['users', kettleTarget] });
    },
  });
}
