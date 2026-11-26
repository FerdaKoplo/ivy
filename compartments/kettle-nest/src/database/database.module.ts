import { Global, Inject, Module, type OnModuleDestroy } from '@nestjs/common';
import { parseBackendEnv } from '@ivy/pocket';
import { createDb, type DbConnection, type IvyDatabase } from '@ivy/cellar';

export const DB_CONNECTION = Symbol('DB_CONNECTION');
export const DRIZZLE_DB = Symbol('DRIZZLE_DB');

@Global()
@Module({
  providers: [
    {
      provide: DB_CONNECTION,
      useFactory: (): DbConnection => {
        const env = parseBackendEnv();
        return createDb(env.DATABASE_URL);
      },
    },
    {
      provide: DRIZZLE_DB,
      inject: [DB_CONNECTION],
      useFactory: (connection: DbConnection): IvyDatabase => connection.db,
    },
  ],
  exports: [DRIZZLE_DB],
})
export class DatabaseModule implements OnModuleDestroy {
  constructor(
    @Inject(DB_CONNECTION) private readonly connection: DbConnection,
  ) {}

  async onModuleDestroy(): Promise<void> {
    await this.connection.close();
  }
}
