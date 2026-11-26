import fs from "node:fs";
import path from "node:path";
import { say, table, tone } from "../lib/ui.mjs";

export const runAbout = (root) => {
  const pkg = JSON.parse(
    fs.readFileSync(path.join(root, "package.json"), "utf8"),
  );

  table(
    ["KIND", "NAME", "ROLE", "LOCATION"],
    [
      ["Ecosystem", "Tea Party · Ivy", "Workspace root", tone.muted(pkg.name)],
      [
        "Compartment",
        "@ivy/parlor",
        "React 19 + Vite + Zustand + TanStack Query + shadcn/ui",
        "compartments/parlor (:5173)",
      ],
      [
        "Compartment",
        "@ivy/kettle-nest",
        "NestJS 11 Modular Monolith + Zod Pipes",
        "compartments/kettle-nest (:3001)",
      ],
      [
        "Compartment",
        "@ivy/kettle-express",
        "Express 5 Modular Monolith + Zod Middleware",
        "compartments/kettle-express (:3002)",
      ],
      [
        "Belonging",
        "@ivy/ledger",
        "Shared Zod schemas & API DTOs",
        "belongings/ledger",
      ],
      [
        "Belonging",
        "@ivy/cellar",
        "Drizzle ORM + PostgreSQL 16 schemas",
        "belongings/cellar",
      ],
      [
        "Belonging",
        "@ivy/pocket",
        "Zod-validated environment settings",
        "belongings/pocket",
      ],
      ["Steward", "ivy", "Artisan-style generators & checks", "steward/"],
    ],
  );

  console.log("");
  say("Calm, expressionless, and strictly typed.");
};
