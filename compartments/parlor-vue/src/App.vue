<script setup lang="ts">
import Badge from '@/components/ui/Badge.vue';
import Button from '@/components/ui/Button.vue';
import { useHealth } from '@/features/users/api/use-users';
import UsersPanel from '@/features/users/components/UsersPanel.vue';
import { useAppStore } from '@/stores/app-store';

const appStore = useAppStore();
const healthQuery = useHealth();
</script>

<template>
  <div class="min-h-screen bg-zinc-50/60">
    <header class="border-b bg-background">
      <div
        class="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-6 py-4"
      >
        <div>
          <div class="flex items-center gap-2">
            <span class="text-emerald-700" aria-hidden="true">◆</span>
            <h1 class="text-xl font-semibold tracking-tight">Ivy</h1>
            <Badge variant="outline">Tea Party · Parlor Vue</Badge>
          </div>
          <p class="text-xs text-muted-foreground">
            Calm, modular TypeScript starter · Vue 3 + Pinia + Vue Query + Ledger + Cellar
          </p>
        </div>

        <div class="flex items-center gap-3">
          <div class="flex items-center rounded-md border bg-muted/40 p-1">
            <Button
              size="sm"
              :variant="appStore.kettleTarget === 'nest' ? 'default' : 'ghost'"
              @click="appStore.setKettleTarget('nest')"
            >
              Kettle Nest (:3001)
            </Button>
            <Button
              size="sm"
              :variant="appStore.kettleTarget === 'express' ? 'default' : 'ghost'"
              @click="appStore.setKettleTarget('express')"
            >
              Kettle Express (:3002)
            </Button>
          </div>

          <Badge v-if="healthQuery.isSuccess.value" variant="success">
            {{ healthQuery.data.value?.service }}: ok
          </Badge>
          <Badge v-else variant="destructive">
            {{ appStore.kettleTarget === 'nest' ? 'kettle-nest' : 'kettle-express' }}: offline
          </Badge>
        </div>
      </div>
    </header>

    <main class="mx-auto max-w-5xl px-6 py-8">
      <UsersPanel />
    </main>
  </div>
</template>
