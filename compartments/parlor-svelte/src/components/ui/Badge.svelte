<script lang="ts">
  import { cva, type VariantProps } from 'class-variance-authority';
  import type { Snippet } from 'svelte';
  import { cn } from '@/lib/utils';

  const badgeVariants = cva(
    'inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium transition-colors',
    {
      variants: {
        variant: {
          default: 'border-transparent bg-primary text-primary-foreground',
          secondary: 'border-transparent bg-secondary text-secondary-foreground',
          outline: 'text-foreground',
          success: 'border-emerald-200 bg-emerald-50 text-emerald-700',
          destructive: 'border-red-200 bg-red-50 text-red-700',
        },
      },
      defaultVariants: {
        variant: 'default',
      },
    },
  );

  type Props = VariantProps<typeof badgeVariants> & {
    class?: string;
    children?: Snippet;
  };

  let {
    variant = 'default',
    class: className = '',
    children,
  }: Props = $props();
</script>

<span class={cn(badgeVariants({ variant }), className)}>
  {@render children?.()}
</span>
