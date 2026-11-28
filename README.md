# ◆ Ivy

> *Of the House of Phantena — a calm, composed foundation for the Tea Party ecosystem.*

Before a single cup is poured, the table must be set.

Raised in the quiet discipline of the **House of Phantena**, **Ivy** is known for her expressionless composure and unhurried precision. She dislikes noise, hurried improvisation, and tangled rooms. Every project begins the same way under her care: clean boundaries, strict contracts, and nothing left out of place.

This repository is Ivy's modular monolith starter—arranged not into generic folders, but into her **compartments**, her **belongings**, and the **steward** that keeps them in order.

---

## The Arrangement

### Compartments (`compartments/`)
*The rooms where guests are received and tea is prepared.*

| Compartment | Package | Port | Craft |
| :--- | :--- | :--- | :--- |
| **`parlor-react`** | `@ivy/parlor-react` | `:5173` | React 19, Vite, Tailwind CSS v4, shadcn/ui, Zustand, TanStack Query, Zod |
| **`parlor-vue`** | `@ivy/parlor-vue` | `:5174` | Vue 3, Vite, Tailwind CSS v4, shadcn-vue (`reka-ui`), Pinia, TanStack Vue Query, Zod |
| **`parlor-svelte`** | `@ivy/parlor-svelte` | `:5175` | Svelte 5, Vite, Tailwind CSS v4, shadcn-svelte (`bits-ui`), TanStack Svelte Query, Zod |
| **`kettle-nest`** | `@ivy/kettle-nest` | `:3001` | NestJS 11 modular monolith — measured, structured, DI-driven |
| **`kettle-express`** | `@ivy/kettle-express` | `:3002` | Express 5 modular monolith — swift, minimal, direct |

All three Parlors share the same visual theme from `@ivy/palette` and uphold the exact same `@ivy/ledger` contract against both Kettles—both pre-wired with `/health`, `/health/ready` (PostgreSQL readiness), `helmet`, rate limiting, and structured `pino` logging.

### Belongings (`belongings/`)
*The quiet essentials Ivy carries across every compartment.*

| Belonging | Package | Purpose |
| :--- | :--- | :--- |
| **`ledger`** | `@ivy/ledger` | Shared Zod schemas, DTOs, and response envelopes — one source of truth |
| **`cellar`** | `@ivy/cellar` | Drizzle ORM + PostgreSQL 16 with per-module schema files |
| **`pocket`** | `@ivy/pocket` | Zod-validated environment configuration |
| **`palette`** | `@ivy/palette` | Shared Tailwind CSS v4 OKLCH theme tokens for all Parlors |

### Tasting (`tasting/`)
*One quiet table where every compartment and belonging is verified.*

All unit tests live together under `tasting/` (`@ivy/tasting`), organized by compartment and belonging (`kettle-nest/`, `kettle-express/`, `parlor-react/`, `parlor-vue/`, `parlor-svelte/`, `ledger/`, `steward/`) and powered by a unified Vitest multi-project setup—so you never have to cd into individual folders to write or run tests.

```bash
pnpm ivy test                # Run every suite
pnpm ivy test nest           # Test only Kettle Nest
pnpm ivy test react          # Test only Parlor React
pnpm ivy test vue nest       # Test multiple targets together
pnpm ivy test react --watch  # Watch mode
pnpm ivy make:test nest billing
```

### Steward (`steward/`)
*Order, maintained without ceremony.*

A lightweight `php artisan` / `nest`-inspired CLI (`pnpm ivy`) powered by plain `.tmpl` templates in `steward/templates/` and modular per-target generators in `steward/generators/`.

---

## Setting the Table

```bash
pnpm install
docker compose up -d
pnpm ivy setup
```

*(Or run step-by-step: `cp .env.example .env && pnpm build && pnpm cellar:push && pnpm cellar:seed && pnpm ivy doctor`.)*

Starting a new project and only want one Parlor and one Kettle? Let Ivy clear the rest of the table cleanly:

```bash
# Preview what will be pruned
pnpm ivy select vue nest --dry-run

# Keep only parlor-vue + kettle-nest
pnpm ivy select vue nest
```

Once ready, serve your chosen compartments:

```bash
pnpm ivy serve react     # Parlor React (:5173) + Kettle Nest (:3001)
pnpm ivy serve vue       # Parlor Vue (:5174) + Kettle Nest (:3001)
pnpm ivy serve svelte    # Parlor Svelte (:5175) + Kettle Nest (:3001)
pnpm ivy serve express   # Parlor React (:5173) + Kettle Express (:3002)
pnpm ivy serve           # Everything together
```

---

## The Steward (`pnpm ivy`)

Inspect the full catalog at any time with `pnpm ivy list`.

| Command | Purpose |
| :--- | :--- |
| `pnpm ivy about` | Present active compartments and belongings |
| `pnpm ivy doctor` | Inspect Node, pnpm, `.env`, belongings, and Cellar connectivity |
| `pnpm ivy setup` | Initialize `.env`, build workspace, push & seed Cellar |
| `pnpm ivy routes [nest\|express]` | Print registered HTTP routes across Kettles |
| `pnpm ivy serve [react\|vue\|svelte\|nest\|express\|all]` | Start Parlor and Kettle dev servers |
| `pnpm ivy test [nest\|express\|react\|vue\|svelte\|ledger\|steward]` | Run unified unit tests from `tasting/` *(alias: `taste`)* |
| `pnpm ivy select <react\|vue\|svelte> <nest\|express>` | Keep one Parlor + one Kettle and prune unused compartments *(alias: `prune`)* |
| `pnpm ivy make:module <name>` | Scaffold & auto-wire a full-CRUD domain module + `tasting/` specs *(alias: `make:resource`)* |
| `pnpm ivy make:test <target> <name>` | Scaffold a unit test inside `tasting/<target>/` *(alias: `make:spec`)* |
| `pnpm ivy make:ledger <name>` | Add a Zod contract in `@ivy/ledger` *(alias: `make:contract`)* |
| `pnpm ivy make:cellar <name>` | Add a Drizzle table in `@ivy/cellar` *(alias: `make:schema`)* |
| `pnpm ivy make:parlor <name>` | Add TanStack Query CRUD hooks for active Parlor(s) *(alias: `make:feature`)* |
| `pnpm ivy make:store <name>` | Add a store (Zustand / Pinia / Svelte) in active Parlor(s) |
| `pnpm ivy cellar:generate \| migrate \| push \| seed \| studio` | Drizzle Kit & Cellar seeder workflows *(aliases: `db:*`)* |

Options:
* `--dry-run` — preview changes before writing or pruning files.
* `--parlor <react|vue|svelte|all>` — scope `make:module`, `make:parlor`, or `make:store` to a single Parlor.

---

## Production Containers

Multi-stage Dockerfiles powered by `turbo prune` live in `docker/`:

```bash
# Build a Kettle API container (nest or express)
docker build -f docker/Dockerfile.kettle --build-arg KETTLE=nest -t ivy-kettle .

# Build a Parlor frontend container (react, vue, or svelte)
docker build -f docker/Dockerfile.parlor --build-arg PARLOR=react -t ivy-parlor .
```

---

## House Rules

1. **Modular monolith first.** Keep domains self-contained inside `modules/<domain>` and `belongings/cellar/src/schema/`. Extract a standalone service only when a domain truly earns its own deployment.
2. **One ledger, every room.** Define validation and shapes once in `@ivy/ledger`; reuse them across React, Vue, Svelte, NestJS, and Express.
3. **One palette, three parlors.** Adjust theme tokens once in `belongings/palette/theme.css` so every frontend carries Ivy's quiet aesthetic.
4. **Calm verification.** Run `pnpm build`, `pnpm typecheck`, `pnpm lint`, and `pnpm test` before closing a session.

---

## License

Released under the [MIT License](./LICENSE).

---

*Everything is in order.*
