import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useHealth } from '@/features/users/api/use-users';
import { UsersPanel } from '@/features/users/components/users-panel';
import { useAppStore } from '@/stores/app-store';

export function App() {
  const kettleTarget = useAppStore((state) => state.kettleTarget);
  const setKettleTarget = useAppStore((state) => state.setKettleTarget);
  const healthQuery = useHealth();

  return (
    <div className="min-h-screen bg-zinc-50/60">
      <header className="border-b bg-background">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-6 py-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-emerald-700" aria-hidden="true">
                ◆
              </span>
              <h1 className="text-xl font-semibold tracking-tight">Ivy</h1>
              <Badge variant="outline">Tea Party · Parlor React</Badge>
            </div>
            <p className="text-xs text-muted-foreground">
              Calm, modular TypeScript starter · Parlor + Kettles + Ledger + Cellar
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center rounded-md border bg-muted/40 p-1">
              <Button
                size="sm"
                variant={kettleTarget === 'nest' ? 'default' : 'ghost'}
                onClick={() => setKettleTarget('nest')}
              >
                Kettle Nest (:3001)
              </Button>
              <Button
                size="sm"
                variant={kettleTarget === 'express' ? 'default' : 'ghost'}
                onClick={() => setKettleTarget('express')}
              >
                Kettle Express (:3002)
              </Button>
            </div>

            {healthQuery.isSuccess ? (
              <Badge variant="success">{healthQuery.data.service}: ok</Badge>
            ) : (
              <Badge variant="destructive">
                {kettleTarget === 'nest' ? 'kettle-nest' : 'kettle-express'}: offline
              </Badge>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-8">
        <UsersPanel />
      </main>
    </div>
  );
}
