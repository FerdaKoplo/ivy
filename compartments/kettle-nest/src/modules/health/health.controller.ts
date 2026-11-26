import { Controller, Get } from '@nestjs/common';
import type { HealthResponse } from '@ivy/ledger';

@Controller('health')
export class HealthController {
  @Get()
  check(): HealthResponse {
    return {
      status: 'ok',
      service: 'kettle-nest',
      timestamp: new Date().toISOString(),
    };
  }
}
