import type { HealthResponse } from '@ivy/ledger';
import { Controller, Get } from '@nestjs/common';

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
