<script setup lang="ts">
import { createUserSchema, type UserRole } from '@ivy/ledger';
import { Trash2, UserPlus } from 'lucide-vue-next';
import { computed, ref } from 'vue';
import Badge from '@/components/ui/Badge.vue';
import Button from '@/components/ui/Button.vue';
import Card from '@/components/ui/Card.vue';
import Input from '@/components/ui/Input.vue';
import { ApiClientError } from '@/lib/api-client';
import { useCreateUser, useDeleteUser, useUsers } from '../api/use-users';

const name = ref('');
const email = ref('');
const role = ref<UserRole>('member');
const fieldErrors = ref<Record<string, string>>({});

const usersQuery = useUsers();
const createUser = useCreateUser();
const deleteUser = useDeleteUser();

const serverError = computed(() => {
  const err = createUser.error.value;
  if (!err) return null;
  return err instanceof ApiClientError ? err.message : err.message;
});

function handleSubmit() {
  fieldErrors.value = {};
  const parsed = createUserSchema.safeParse({
    name: name.value,
    email: email.value,
    role: role.value,
  });

  if (!parsed.success) {
    const next: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      next[String(issue.path[0] ?? 'form')] = issue.message;
    }
    fieldErrors.value = next;
    return;
  }

  createUser.mutate(parsed.data, {
    onSuccess: () => {
      name.value = '';
      email.value = '';
      role.value = 'member';
    },
  });
}
</script>

<template>
  <div class="grid gap-6 md:grid-cols-5">
    <Card class="md:col-span-2">
      <div class="flex flex-col space-y-1.5 p-6">
        <h3 class="flex items-center gap-2 text-lg font-semibold leading-none tracking-tight">
          <UserPlus class="h-4 w-4" />
          Create User
        </h3>
        <p class="text-sm text-muted-foreground">
          Validated across Parlor Vue & Kettle with shared @ivy/ledger Zod schemas.
        </p>
      </div>
      <div class="p-6 pt-0">
        <form class="space-y-4" @submit.prevent="handleSubmit">
          <div class="space-y-1.5">
            <label for="vue-name" class="text-sm font-medium">Name</label>
            <Input id="vue-name" v-model="name" placeholder="Ada Lovelace" />
            <p v-if="fieldErrors.name" class="text-xs text-destructive">
              {{ fieldErrors.name }}
            </p>
          </div>

          <div class="space-y-1.5">
            <label for="vue-email" class="text-sm font-medium">Email</label>
            <Input
              id="vue-email"
              v-model="email"
              type="email"
              placeholder="ada@example.com"
            />
            <p v-if="fieldErrors.email" class="text-xs text-destructive">
              {{ fieldErrors.email }}
            </p>
          </div>

          <div class="space-y-1.5">
            <label for="vue-role" class="text-sm font-medium">Role</label>
            <select
              id="vue-role"
              v-model="role"
              class="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value="member">Member</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          <p
            v-if="serverError"
            class="rounded-md bg-red-50 px-3 py-2 text-xs text-red-700"
          >
            {{ serverError }}
          </p>

          <Button
            type="submit"
            class="w-full"
            :disabled="createUser.isPending.value"
          >
            {{ createUser.isPending.value ? 'Saving...' : 'Create User' }}
          </Button>
        </form>
      </div>
    </Card>

    <Card class="md:col-span-3">
      <div class="flex flex-col space-y-1.5 p-6">
        <h3 class="text-lg font-semibold leading-none tracking-tight">
          Users ({{ usersQuery.data.value?.meta.total ?? 0 }})
        </h3>
        <p class="text-sm text-muted-foreground">
          Fetched via TanStack Vue Query from the active Kettle compartment.
        </p>
      </div>
      <div class="p-6 pt-0">
        <p v-if="usersQuery.isLoading.value" class="text-sm text-muted-foreground">
          Loading users...
        </p>
        <div
          v-else-if="usersQuery.isError.value"
          class="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          Could not reach Kettle or Cellar. Make sure PostgreSQL is running (
          <code>docker compose up -d</code>) and run
          <code>pnpm cellar:push</code>.
        </div>
        <p
          v-else-if="usersQuery.data.value?.data.length === 0"
          class="text-sm text-muted-foreground"
        >
          No users yet. Create one on the left.
        </p>
        <ul v-else class="divide-y">
          <li
            v-for="user in usersQuery.data.value?.data"
            :key="user.id"
            class="flex items-center justify-between py-3"
          >
            <div>
              <div class="flex items-center gap-2">
                <span class="font-medium">{{ user.name }}</span>
                <Badge :variant="user.role === 'admin' ? 'default' : 'secondary'">
                  {{ user.role }}
                </Badge>
              </div>
              <p class="text-xs text-muted-foreground">{{ user.email }}</p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              :disabled="deleteUser.isPending.value"
              @click="deleteUser.mutate(user.id)"
            >
              <Trash2 class="h-4 w-4 text-muted-foreground" />
            </Button>
          </li>
        </ul>
      </div>
    </Card>
  </div>
</template>
