import { useState, type FormEvent } from 'react';
import { createUserSchema, type UserRole } from '@ivy/ledger';
import { Trash2, UserPlus } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { ApiClientError } from '@/lib/api-client';
import { useCreateUser, useDeleteUser, useUsers } from '../api/use-users';

export function UsersPanel() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<UserRole>('member');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const usersQuery = useUsers();
  const createUser = useCreateUser();
  const deleteUser = useDeleteUser();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFieldErrors({});

    const parsed = createUserSchema.safeParse({ name, email, role });
    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? 'form');
        nextErrors[key] = issue.message;
      }
      setFieldErrors(nextErrors);
      return;
    }

    createUser.mutate(parsed.data, {
      onSuccess: () => {
        setName('');
        setEmail('');
        setRole('member');
      },
    });
  };

  const serverError =
    createUser.error instanceof ApiClientError
      ? createUser.error.message
      : createUser.error?.message;

  return (
    <div className="grid gap-6 md:grid-cols-5">
      <Card className="md:col-span-2">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UserPlus className="h-4 w-4" />
            Create User
          </CardTitle>
          <CardDescription>
            Validated across Parlor & Kettle with shared @ivy/ledger Zod schemas.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="name" className="text-sm font-medium">
                Name
              </label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ada Lovelace"
              />
              {fieldErrors.name && (
                <p className="text-xs text-destructive">{fieldErrors.name}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="email" className="text-sm font-medium">
                Email
              </label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ada@example.com"
              />
              {fieldErrors.email && (
                <p className="text-xs text-destructive">{fieldErrors.email}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="role" className="text-sm font-medium">
                Role
              </label>
              <select
                id="role"
                value={role}
                onChange={(e) => setRole(e.target.value as UserRole)}
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="member">Member</option>
                <option value="admin">Admin</option>
              </select>
            </div>

            {serverError && (
              <p className="rounded-md bg-red-50 px-3 py-2 text-xs text-red-700">
                {serverError}
              </p>
            )}

            <Button
              type="submit"
              className="w-full"
              disabled={createUser.isPending}
            >
              {createUser.isPending ? 'Saving...' : 'Create User'}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card className="md:col-span-3">
        <CardHeader>
          <CardTitle>Users ({usersQuery.data?.meta.total ?? 0})</CardTitle>
          <CardDescription>
            Fetched via TanStack Query from the active Kettle compartment.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {usersQuery.isLoading ? (
            <p className="text-sm text-muted-foreground">Loading users...</p>
          ) : usersQuery.isError ? (
            <div className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              Could not reach Kettle or Cellar. Make sure PostgreSQL is running (
              <code>docker compose up -d</code>) and run{' '}
              <code>pnpm cellar:push</code>.
            </div>
          ) : usersQuery.data?.data.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No users yet. Create one on the left.
            </p>
          ) : (
            <ul className="divide-y">
              {usersQuery.data?.data.map((user) => (
                <li
                  key={user.id}
                  className="flex items-center justify-between py-3"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{user.name}</span>
                      <Badge
                        variant={
                          user.role === 'admin' ? 'default' : 'secondary'
                        }
                      >
                        {user.role}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {user.email}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Delete ${user.name}`}
                    disabled={deleteUser.isPending}
                    onClick={() => deleteUser.mutate(user.id)}
                  >
                    <Trash2 className="h-4 w-4 text-muted-foreground" />
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
