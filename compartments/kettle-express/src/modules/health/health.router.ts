import type { HealthResponse, ReadinessResponse } from '@ivy/ledger';
import { Router } from 'express';

export function createHealthRouter(
  checkReadiness: () => Promise<boolean> = async () => true,
): Router {
  const router = Router();

  router.get('/', (_req, res) => {
    const payload: HealthResponse = {
      status: 'ok',
      service: 'kettle-express',
      timestamp: new Date().toISOString(),
    };
    res.json(payload);
  });

  router.get('/ready', async (_req, res) => {
    const dbUp = await checkReadiness();
    const payload: ReadinessResponse = {
      status: dbUp ? 'ready' : 'not_ready',
      service: 'kettle-express',
      database: dbUp ? 'up' : 'down',
      timestamp: new Date().toISOString(),
    };
    res.status(dbUp ? 200 : 503).json(payload);
  });

  return router;
}
