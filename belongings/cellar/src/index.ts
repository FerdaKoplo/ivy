import { sql } from 'drizzle-orm';
import { type PostgresJsDatabase, drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema/index';

export * from './schema/index';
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

/**
 * Checks whether PostgreSQL responds to a lightweight readiness query.
 */
export async function pingDb(db: IvyDatabase): Promise<boolean> {
  try {
    await db.execute(sql`select 1`);
    return true;
  } catch {
    return false;
  }
}
