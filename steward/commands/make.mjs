import {
  appendLineIfMissing,
  insertBeforeMarker,
  toNames,
  writeOnce,
} from '../lib/fs-utils.mjs';
import { say } from '../lib/ui.mjs';

export function makeLedger(root, rawName, opts = {}) {
  const { kebab, pascal, camel } = toNames(rawName);
  const relPath = `belongings/ledger/src/modules/${kebab}.ts`;

  writeOnce(
    root,
    relPath,
    `import { z } from 'zod';
import {
  createItemResponseSchema,
  createListResponseSchema,
} from '../common.js';

export const ${camel}Schema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1).max(120),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export type ${pascal}Dto = z.infer<typeof ${camel}Schema>;

export const create${pascal}Schema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(120),
});

export type Create${pascal}Input = z.infer<typeof create${pascal}Schema>;

export const ${camel}ListResponseSchema = createListResponseSchema(${camel}Schema);
export type ${pascal}ListResponse = z.infer<typeof ${camel}ListResponseSchema>;

export const ${camel}ItemResponseSchema = createItemResponseSchema(${camel}Schema);
export type ${pascal}ItemResponse = z.infer<typeof ${camel}ItemResponseSchema>;
`,
    opts,
  );

  appendLineIfMissing(
    root,
    'belongings/ledger/src/index.ts',
    `export * from './modules/${kebab}.js';`,
    opts,
  );
}

export function makeCellar(root, rawName, opts = {}) {
  const { kebab, pascal, camel, snake } = toNames(rawName);
  const relPath = `belongings/cellar/src/schema/${kebab}.ts`;

  writeOnce(
    root,
    relPath,
    `import { pgTable, timestamp, uuid, varchar } from 'drizzle-orm/pg-core';

export const ${camel} = pgTable('${snake}', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: varchar('name', { length: 120 }).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

export type ${pascal}Record = typeof ${camel}.$inferSelect;
export type New${pascal}Record = typeof ${camel}.$inferInsert;
`,
    opts,
  );

  appendLineIfMissing(
    root,
    'belongings/cellar/src/schema/index.ts',
    `export * from './${kebab}.js';`,
    opts,
  );
}

export function makeParlorFeature(root, rawName, opts = {}) {
  const { kebab, pascal, camel } = toNames(rawName);

  writeOnce(
    root,
    `compartments/parlor/src/features/${kebab}/api/use-${kebab}.ts`,
    `import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ${camel}ItemResponseSchema,
  ${camel}ListResponseSchema,
  type Create${pascal}Input,
} from '@ivy/ledger';
import { apiFetch } from '@/lib/api-client';
import { useAppStore } from '@/stores/app-store';

export function use${pascal}List() {
  const kettleTarget = useAppStore((state) => state.kettleTarget);

  return useQuery({
    queryKey: ['${kebab}', kettleTarget],
    queryFn: () =>
      apiFetch('/api/${kebab}', { schema: ${camel}ListResponseSchema }),
  });
}

export function useCreate${pascal}() {
  const queryClient = useQueryClient();
  const kettleTarget = useAppStore((state) => state.kettleTarget);

  return useMutation({
    mutationFn: (input: Create${pascal}Input) =>
      apiFetch('/api/${kebab}', {
        method: 'POST',
        body: JSON.stringify(input),
        schema: ${camel}ItemResponseSchema,
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['${kebab}', kettleTarget] });
    },
  });
}
`,
    opts,
  );
}

export function makeStore(root, rawName, opts = {}) {
  const { kebab, pascal } = toNames(rawName);

  writeOnce(
    root,
    `compartments/parlor/src/stores/${kebab}-store.ts`,
    `import { create } from 'zustand';

interface ${pascal}State {
  selectedId: string | null;
  setSelectedId: (id: string | null) => void;
}

export const use${pascal}Store = create<${pascal}State>((set) => ({
  selectedId: null,
  setSelectedId: (selectedId) => set({ selectedId }),
}));
`,
    opts,
  );
}

export function makeModule(root, rawName, opts = {}) {
  const { kebab, pascal, camel } = toNames(rawName);

  makeLedger(root, kebab, opts);
  makeCellar(root, kebab, opts);

  // Kettle Nest module
  writeOnce(
    root,
    `compartments/kettle-nest/src/modules/${kebab}/${kebab}.service.ts`,
    `import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import type { Create${pascal}Input, ${pascal}Dto } from '@ivy/ledger';
import { ${camel}, desc, eq, type IvyDatabase, type ${pascal}Record } from '@ivy/cellar';
import { DRIZZLE_DB } from '../../database/database.module';

function toDto(record: ${pascal}Record): ${pascal}Dto {
  return {
    id: record.id,
    name: record.name,
    createdAt: record.createdAt.toISOString(),
    updatedAt: record.updatedAt.toISOString(),
  };
}

@Injectable()
export class ${pascal}Service {
  constructor(@Inject(DRIZZLE_DB) private readonly db: IvyDatabase) {}

  async list() {
    const rows = await this.db
      .select()
      .from(${camel})
      .orderBy(desc(${camel}.createdAt));
    return { data: rows.map(toDto), meta: { total: rows.length } };
  }

  async findById(id: string) {
    const [row] = await this.db.select().from(${camel}).where(eq(${camel}.id, id));
    if (!row) {
      throw new NotFoundException(\`${pascal} \${id} not found\`);
    }
    return toDto(row);
  }

  async create(input: Create${pascal}Input) {
    const [created] = await this.db
      .insert(${camel})
      .values({ name: input.name })
      .returning();
    if (!created) {
      throw new Error('Failed to create ${kebab} record');
    }
    return toDto(created);
  }
}
`,
    opts,
  );

  writeOnce(
    root,
    `compartments/kettle-nest/src/modules/${kebab}/${kebab}.controller.ts`,
    `import {
  Body,
  Controller,
  Get,
  Inject,
  Param,
  ParseUUIDPipe,
  Post,
} from '@nestjs/common';
import {
  create${pascal}Schema,
  type Create${pascal}Input,
  type ${pascal}ItemResponse,
  type ${pascal}ListResponse,
} from '@ivy/ledger';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe';
import { ${pascal}Service } from './${kebab}.service';

@Controller('api/${kebab}')
export class ${pascal}Controller {
  constructor(
    @Inject(${pascal}Service) private readonly service: ${pascal}Service,
  ) {}

  @Get()
  list(): Promise<${pascal}ListResponse> {
    return this.service.list();
  }

  @Get(':id')
  async findOne(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<${pascal}ItemResponse> {
    return { data: await this.service.findById(id) };
  }

  @Post()
  async create(
    @Body(new ZodValidationPipe(create${pascal}Schema)) input: Create${pascal}Input,
  ): Promise<${pascal}ItemResponse> {
    return { data: await this.service.create(input) };
  }
}
`,
    opts,
  );

  writeOnce(
    root,
    `compartments/kettle-nest/src/modules/${kebab}/${kebab}.module.ts`,
    `import { Module } from '@nestjs/common';
import { ${pascal}Controller } from './${kebab}.controller';
import { ${pascal}Service } from './${kebab}.service';

@Module({
  controllers: [${pascal}Controller],
  providers: [${pascal}Service],
  exports: [${pascal}Service],
})
export class ${pascal}Module {}
`,
    opts,
  );

  insertBeforeMarker(
    root,
    'compartments/kettle-nest/src/app.module.ts',
    [
      {
        marker: '// ivy:nest-imports',
        snippet: `import { ${pascal}Module } from './modules/${kebab}/${kebab}.module';`,
      },
      {
        marker: '// ivy:nest-modules',
        snippet: `${pascal}Module,`,
      },
    ],
    opts,
  );

  // Kettle Express module
  writeOnce(
    root,
    `compartments/kettle-express/src/modules/${kebab}/${kebab}.service.ts`,
    `import type { Create${pascal}Input, ${pascal}Dto } from '@ivy/ledger';
import { ${camel}, desc, eq, type IvyDatabase, type ${pascal}Record } from '@ivy/cellar';
import { HttpError } from '../../common/errors/http-error.js';

function toDto(record: ${pascal}Record): ${pascal}Dto {
  return {
    id: record.id,
    name: record.name,
    createdAt: record.createdAt.toISOString(),
    updatedAt: record.updatedAt.toISOString(),
  };
}

export interface ${pascal}ServicePort {
  list(): Promise<{ data: ${pascal}Dto[]; meta: { total: number } }>;
  findById(id: string): Promise<${pascal}Dto>;
  create(input: Create${pascal}Input): Promise<${pascal}Dto>;
}

export class ${pascal}Service implements ${pascal}ServicePort {
  constructor(private readonly db: IvyDatabase) {}

  async list() {
    const rows = await this.db
      .select()
      .from(${camel})
      .orderBy(desc(${camel}.createdAt));
    return { data: rows.map(toDto), meta: { total: rows.length } };
  }

  async findById(id: string) {
    const [row] = await this.db.select().from(${camel}).where(eq(${camel}.id, id));
    if (!row) {
      throw new HttpError(404, \`${pascal} \${id} not found\`, 'NOT_FOUND');
    }
    return toDto(row);
  }

  async create(input: Create${pascal}Input) {
    const [created] = await this.db
      .insert(${camel})
      .values({ name: input.name })
      .returning();
    if (!created) {
      throw new Error('Failed to create ${kebab} record');
    }
    return toDto(created);
  }
}
`,
    opts,
  );

  writeOnce(
    root,
    `compartments/kettle-express/src/modules/${kebab}/${kebab}.router.ts`,
    `import { Router } from 'express';
import { create${pascal}Schema, type Create${pascal}Input } from '@ivy/ledger';
import {
  validateBody,
  validateUuidParam,
} from '../../common/middleware/validate.js';
import type { ${pascal}ServicePort } from './${kebab}.service.js';

export function create${pascal}Router(service: ${pascal}ServicePort): Router {
  const router = Router();

  router.get('/', async (_req, res) => {
    res.json(await service.list());
  });

  router.get('/:id', validateUuidParam('id'), async (req, res) => {
    res.json({ data: await service.findById(String(req.params.id)) });
  });

  router.post('/', validateBody(create${pascal}Schema), async (req, res) => {
    const item = await service.create(req.body as Create${pascal}Input);
    res.status(201).json({ data: item });
  });

  return router;
}
`,
    opts,
  );

  insertBeforeMarker(
    root,
    'compartments/kettle-express/src/app.ts',
    [
      {
        marker: '// ivy:express-imports',
        snippet: `import { create${pascal}Router } from './modules/${kebab}/${kebab}.router.js';\nimport type { ${pascal}ServicePort } from './modules/${kebab}/${kebab}.service.js';`,
      },
      {
        marker: '// ivy:express-deps',
        snippet: `${camel}Service?: ${pascal}ServicePort;`,
      },
      {
        marker: '// ivy:express-routes',
        snippet: `if (deps.${camel}Service) {\n  app.use('/api/${kebab}', create${pascal}Router(deps.${camel}Service));\n}`,
      },
    ],
    opts,
  );

  insertBeforeMarker(
    root,
    'compartments/kettle-express/src/index.ts',
    [
      {
        marker: '// ivy:express-index-imports',
        snippet: `import { ${pascal}Service } from './modules/${kebab}/${kebab}.service.js';`,
      },
      {
        marker: '// ivy:express-index-services',
        snippet: `const ${camel}Service = new ${pascal}Service(connection.db);`,
      },
      {
        marker: '// ivy:express-index-deps',
        snippet: `${camel}Service,`,
      },
    ],
    opts,
  );

  makeParlorFeature(root, kebab, opts);

  console.log('');
  say(
    opts.dryRun
      ? `Dry run complete for "${kebab}". No files were touched.`
      : `"${kebab}" has been prepared. Run "pnpm build && pnpm cellar:push" when ready.`,
  );
}
