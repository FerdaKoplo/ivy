import { type IvyDatabase, pingDb } from '@ivy/cellar';
import type { HealthResponse, ReadinessResponse } from '@ivy/ledger';
import { Controller, Get, Inject, ServiceUnavailableException } from '@nestjs/common';
import { DRIZZLE_DB } from '../../database/database.module';

@Controller('health')
export class HealthController {
  constructor(@Inject(DRIZZLE_DB) private readonly db: IvyDatabase) {}

  @Get()
  check(): HealthResponse {
    return {
      status: 'ok',
      service: 'kettle-nest',
      timestamp: new Date().toISOString(),
    };
  }

  @Get('ready')
  async ready(): Promise<ReadinessResponse> {
    const dbUp = await pingDb(this.db);
    const payload: ReadinessResponse = {
      status: dbUp ? 'ready' : 'not_ready',
      service: 'kettle-nest',
      database: dbUp ? 'up' : 'down',
      timestamp: new Date().toISOString(),
    };

    if (!dbUp) {
      throw new ServiceUnavailableException(payload);
    }

    return payload;
  }
}
