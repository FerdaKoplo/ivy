import { drizzle, type PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema/index.js';

export * from './schema/index.js';
export { schema };
export { count, desc, eq, sql } from 'drizzle-orm';

export type IvyDatabase = PostgresJsDatabase<typeof schema>;

export interface DbConnection {
  db: IvyDatabase;
  close: () => Promise<void>;
}

/**
 * Creates a Drizzle ORM PostgreSQL connection bound to the modular schema.
 */
export function createDb(databaseUrl: string): DbConnection {
  const client = postgres(databaseUrl, {
    max: 10,
    idle_timeout: 20,
  });

  const db = drizzle(client, { schema });

  return {
    db,
    close: async () => {
      await client.end();
    },
  };
}
