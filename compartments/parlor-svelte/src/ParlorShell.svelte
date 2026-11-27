<script lang="ts">
  import Badge from '@/components/ui/Badge.svelte';
  import Button from '@/components/ui/Button.svelte';
  import { createHealthQuery } from '@/features/users/api/use-users';
  import UsersPanel from '@/features/users/components/UsersPanel.svelte';
  import { kettleTarget, setKettleTarget } from '@/stores/app-store';

  const healthQuery = createHealthQuery();
</script>

<div class="min-h-screen bg-zinc-50/60">
  <header class="border-b bg-background">
    <div
      class="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-6 py-4"
    >
      <div>
        <div class="flex items-center gap-2">
          <span class="text-emerald-700" aria-hidden="true">◆</span>
          <h1 class="text-xl font-semibold tracking-tight">Ivy</h1>
          <Badge variant="outline">Tea Party · Parlor Svelte</Badge>
        </div>
        <p class="text-xs text-muted-foreground">
          Calm, modular TypeScript starter · Svelte 5 + Svelte Query + Ledger + Cellar
        </p>
      </div>

      <div class="flex items-center gap-3">
        <div class="flex items-center rounded-md border bg-muted/40 p-1">
          <Button
            size="sm"
            variant={$kettleTarget === 'nest' ? 'default' : 'ghost'}
            onclick={() => setKettleTarget('nest')}
          >
            Kettle Nest (:3001)
          </Button>
          <Button
            size="sm"
            variant={$kettleTarget === 'express' ? 'default' : 'ghost'}
            onclick={() => setKettleTarget('express')}
          >
            Kettle Express (:3002)
          </Button>
        </div>

        {#if $healthQuery.isSuccess}
          <Badge variant="success">{$healthQuery.data.service}: ok</Badge>
        {:else}
          <Badge variant="destructive">
            {$kettleTarget === 'nest' ? 'kettle-nest' : 'kettle-express'}: offline
          </Badge>
        {/if}
      </div>
    </div>
  </header>

  <main class="mx-auto max-w-5xl px-6 py-8">
    <UsersPanel />
  </main>
</div>
