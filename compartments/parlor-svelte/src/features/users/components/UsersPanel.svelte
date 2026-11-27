<script lang="ts">
  import { createUserSchema, type UserRole } from '@ivy/ledger';
  import { Trash2, UserPlus } from '@lucide/svelte';
  import Badge from '@/components/ui/Badge.svelte';
  import Button from '@/components/ui/Button.svelte';
  import Card from '@/components/ui/Card.svelte';
  import Input from '@/components/ui/Input.svelte';
  import { ApiClientError } from '@/lib/api-client';
  import {
    createCreateUserMutation,
    createDeleteUserMutation,
    createUsersQuery,
  } from '../api/use-users';

  let name = $state('');
  let email = $state('');
  let role = $state<UserRole>('member');
  let fieldErrors = $state<Record<string, string>>({});

  const usersQuery = createUsersQuery();
  const createUser = createCreateUserMutation();
  const deleteUser = createDeleteUserMutation();

  function handleSubmit(event: SubmitEvent) {
    event.preventDefault();
    fieldErrors = {};

    const parsed = createUserSchema.safeParse({ name, email, role });
    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        next[String(issue.path[0] ?? 'form')] = issue.message;
      }
      fieldErrors = next;
      return;
    }

    $createUser.mutate(parsed.data, {
      onSuccess: () => {
        name = '';
        email = '';
        role = 'member';
      },
    });
  }

  let serverError = $derived(
    $createUser.error instanceof ApiClientError
      ? $createUser.error.message
      : $createUser.error?.message,
  );
</script>

<div class="grid gap-6 md:grid-cols-5">
  <Card class="md:col-span-2">
    <div class="flex flex-col space-y-1.5 p-6">
      <h3 class="flex items-center gap-2 text-lg font-semibold leading-none tracking-tight">
        <UserPlus class="h-4 w-4" />
        Create User
      </h3>
      <p class="text-sm text-muted-foreground">
        Validated across Parlor Svelte & Kettle with shared @ivy/ledger Zod schemas.
      </p>
    </div>
    <div class="p-6 pt-0">
      <form onsubmit={handleSubmit} class="space-y-4">
        <div class="space-y-1.5">
          <label for="svelte-name" class="text-sm font-medium">Name</label>
          <Input id="svelte-name" bind:value={name} placeholder="Ada Lovelace" />
          {#if fieldErrors.name}
            <p class="text-xs text-destructive">{fieldErrors.name}</p>
          {/if}
        </div>

        <div class="space-y-1.5">
          <label for="svelte-email" class="text-sm font-medium">Email</label>
          <Input
            id="svelte-email"
            type="email"
            bind:value={email}
            placeholder="ada@example.com"
          />
          {#if fieldErrors.email}
            <p class="text-xs text-destructive">{fieldErrors.email}</p>
          {/if}
        </div>

        <div class="space-y-1.5">
          <label for="svelte-role" class="text-sm font-medium">Role</label>
          <select
            id="svelte-role"
            bind:value={role}
            class="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <option value="member">Member</option>
            <option value="admin">Admin</option>
          </select>
        </div>

        {#if serverError}
          <p class="rounded-md bg-red-50 px-3 py-2 text-xs text-red-700">
            {serverError}
          </p>
        {/if}

        <Button type="submit" class="w-full" disabled={$createUser.isPending}>
          {$createUser.isPending ? 'Saving...' : 'Create User'}
        </Button>
      </form>
    </div>
  </Card>

  <Card class="md:col-span-3">
    <div class="flex flex-col space-y-1.5 p-6">
      <h3 class="text-lg font-semibold leading-none tracking-tight">
        Users ({$usersQuery.data?.meta.total ?? 0})
      </h3>
      <p class="text-sm text-muted-foreground">
        Fetched via TanStack Svelte Query from the active Kettle compartment.
      </p>
    </div>
    <div class="p-6 pt-0">
      {#if $usersQuery.isLoading}
        <p class="text-sm text-muted-foreground">Loading users...</p>
      {:else if $usersQuery.isError}
        <div class="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          Could not reach Kettle or Cellar. Make sure PostgreSQL is running (
          <code>docker compose up -d</code>) and run
          <code>pnpm cellar:push</code>.
        </div>
      {:else if $usersQuery.data?.data.length === 0}
        <p class="text-sm text-muted-foreground">
          No users yet. Create one on the left.
        </p>
      {:else}
        <ul class="divide-y">
          {#each $usersQuery.data?.data ?? [] as user (user.id)}
            <li class="flex items-center justify-between py-3">
              <div>
                <div class="flex items-center gap-2">
                  <span class="font-medium">{user.name}</span>
                  <Badge variant={user.role === 'admin' ? 'default' : 'secondary'}>
                    {user.role}
                  </Badge>
                </div>
                <p class="text-xs text-muted-foreground">{user.email}</p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                aria-label={`Delete ${user.name}`}
                disabled={$deleteUser.isPending}
                onclick={() => $deleteUser.mutate(user.id)}
              >
                <Trash2 class="h-4 w-4 text-muted-foreground" />
              </Button>
            </li>
          {/each}
        </ul>
      {/if}
    </div>
  </Card>
</div>
