# Ivy — Tea Party Modular Monolith Starter

Part of the **Tea Party** ecosystem — a calm, expressionless, strictly-typed TypeScript workspace structured into Ivy's **compartments** and **belongings**.

## Layout

### Compartments (`compartments/`)
- **`parlor`** (`@ivy/parlor`, `:5173`): React 19, Vite, Tailwind CSS v4, shadcn/ui, Zustand, TanStack Query, Zod
- **`kettle-nest`** (`@ivy/kettle-nest`, `:3001`): NestJS 11 Modular Monolith
- **`kettle-express`** (`@ivy/kettle-express`, `:3002`): Express 5 Modular Monolith

### Belongings (`belongings/`)
- **`ledger`** (`@ivy/ledger`): Shared Zod schemas, DTOs, and response contracts
- **`cellar`** (`@ivy/cellar`): Drizzle ORM + PostgreSQL 16 modular schemas
- **`pocket`** (`@ivy/pocket`): Zod-validated environment settings

### Steward (`steward/`)
- **`pnpm ivy`**: Artisan / Nest-style CLI for generators, route inspection, health checks, and runtime orchestration

## Quick Start

```bash
cp .env.example .env
pnpm install
docker compose up -d
pnpm build
pnpm cellar:push
pnpm ivy doctor
```

Start development servers:

```bash
# Parlor + Kettle Nest (:3001)
pnpm ivy serve nest

# Parlor + Kettle Express (:3002)
pnpm ivy serve express

# Everything together (switch Kettles live in the Parlor header)
pnpm ivy serve
```

## Steward Commands

```bash
pnpm ivy list
```

| Command | Purpose |
| :--- | :--- |
| `pnpm ivy about` | Display Ivy compartments & belongings |
| `pnpm ivy doctor` | Check Node, pnpm, `.env`, belongings builds, and Cellar DB |
| `pnpm ivy routes [nest\|express]` | Inspect registered HTTP routes across Kettles |
| `pnpm ivy serve [nest\|express\|all]` | Start Parlor + chosen Kettle(s) |
| `pnpm ivy make:module <name>` | Scaffold & auto-wire a full-stack domain module |
| `pnpm ivy make:ledger <name>` | Scaffold a Zod contract in `@ivy/ledger` |
| `pnpm ivy make:cellar <name>` | Scaffold a Drizzle table in `@ivy/cellar` |
| `pnpm ivy make:parlor <name>` | Scaffold Parlor TanStack Query hooks |
| `pnpm ivy make:store <name>` | Scaffold a Zustand store in `@ivy/parlor` |
| `pnpm ivy cellar:generate \| cellar:migrate \| cellar:push \| cellar:studio` | Drizzle Kit database workflows |

Add `--dry-run` to any `make:*` command to preview changes without writing files.
