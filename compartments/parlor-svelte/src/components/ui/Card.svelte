<script lang="ts">
  import type { Snippet } from 'svelte';
  import { cn } from '@/lib/utils';

  let {
    class: className = '',
    children,
  }: { class?: string; children?: Snippet } = $props();
</script>

<div class={cn('rounded-lg border bg-card text-card-foreground shadow-xs', className)}>
  {@render children?.()}
</div>
