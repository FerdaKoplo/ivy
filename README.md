# ◆ Ivy

> _Of the House of Phantena - her grace was a calm, and composed ._

Before a single cup is poured, the table must be set.

Raised in the quiet discipline of the **House of Phantena**, **Ivy** is known for her expressionless composure and unhurried precision. She dislikes noise, hurried improvisation, and tangled rooms. Every letters begins the same way under her care: clean boundaries, strict contracts, and nothing left out of place.

This repository is Ivy's modular monolith starter—arranged into her **compartments**, her **belongings**, and the **steward** that keeps them in order.

---

## The Arrangement

### Compartments (`compartments/`)

_The rooms where guests are received and tea is prepared._

| Compartment          | Package               | Port    | Craft                                                                    |
| :------------------- | :-------------------- | :------ | :----------------------------------------------------------------------- |
| **`parlor`**         | `@ivy/parlor`         | `:5173` | React 19, Vite, Tailwind CSS v4, shadcn/ui, Zustand, TanStack Query, Zod |
| **`kettle-nest`**    | `@ivy/kettle-nest`    | `:3001` | NestJS 11 modular monolith — measured, structured, DI-driven             |
| **`kettle-express`** | `@ivy/kettle-express` | `:3002` | Express 5 modular monolith — swift, minimal, direct                      |

Both Kettles uphold the exact same contract, allowing the Parlor to switch between NestJS and Express without rewriting a single schema or hook.

### Belongings (`belongings/`)

_The quiet essentials Ivy carries across every compartment._

| Belonging    | Package       | Purpose                                                                |
| :----------- | :------------ | :--------------------------------------------------------------------- |
| **`ledger`** | `@ivy/ledger` | Shared Zod schemas, DTOs, and response envelopes — one source of truth |
| **`cellar`** | `@ivy/cellar` | Drizzle ORM + PostgreSQL 16 with per-module schema files               |
| **`pocket`** | `@ivy/pocket` | Zod-validated environment configuration                                |

### Steward (`steward/`)

_Order, maintained without ceremony._

A lightweight `php artisan` / `nest`-inspired CLI (`pnpm ivy`) powered by plain `.tmpl` templates in `steward/templates/` and modular per-target generators in `steward/generators/`.

---

## Setting the Table

```bash
cp .env.example .env
pnpm install
docker compose up -d
pnpm build
pnpm cellar:push
pnpm ivy doctor
```

Once `pnpm ivy doctor` reports that everything is calm and ready to pour, start the compartments:

```bash
# Parlor + Kettle Nest (:3001)
pnpm ivy serve nest

# Parlor + Kettle Express (:3002)
pnpm ivy serve express

# All compartments together (switch Kettles live in the Parlor header)
pnpm ivy serve
```

---

## The Steward (`pnpm ivy`)

Inspect the full catalog at any time with `pnpm ivy list`.

| Command                               | Purpose                                                               |
| :------------------------------------ | :-------------------------------------------------------------------- |
| `pnpm ivy about`                      | Present Ivy's compartments and belongings                             |
| `pnpm ivy doctor`                     | Inspect Node, pnpm, `.env`, built belongings, and Cellar connectivity |
| `pnpm ivy routes [nest\|express]`     | Print registered HTTP routes across Kettles                           |
| `pnpm ivy serve [nest\|express\|all]` | Start the Parlor with the chosen Kettle(s)                            |
| `pnpm ivy make:module <name>`         | Scaffold & auto-wire a full-stack domain module across all layers     |
| `pnpm ivy make:ledger <name>`         | Add a Zod contract in `@ivy/ledger` _(alias: `make:contract`)_        |
| `pnpm ivy make:cellar <name>`         | Add a Drizzle table in `@ivy/cellar` _(alias: `make:schema`)_         |
| `pnpm ivy make:parlor <name>`         | Add TanStack Query hooks in `@ivy/parlor` _(alias: `make:feature`)_   |
| `pnpm ivy make:store <name>`          | Add a Zustand store in `@ivy/parlor`                                  |
| `pnpm ivy cellar:generate`            | Generate Drizzle SQL migrations _(alias: `db:generate`)_              |
| `pnpm ivy cellar:migrate`             | Apply Drizzle migrations _(alias: `db:migrate`)_                      |
| `pnpm ivy cellar:push`                | Push schemas directly to PostgreSQL _(alias: `db:push`)_              |
| `pnpm ivy cellar:studio`              | Open Drizzle Studio _(alias: `db:studio`)_                            |

Pass `--dry-run` to any `make:*` command to review what Ivy will touch before writing a single file.

---

## House Rules

1. **Modular monolith first.** Keep domains self-contained inside `modules/<domain>` and `belongings/cellar/src/schema/`. Extract a standalone service only when a domain truly earns its own deployment.
2. **One ledger, every room.** Define validation and shapes once in `@ivy/ledger`; reuse them in Parlor forms, TanStack Query responses, NestJS pipes, and Express middleware.
3. **Calm verification.** Run `pnpm build`, `pnpm typecheck`, and `pnpm test` before closing a session.

---
