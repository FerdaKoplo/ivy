import { Router } from 'express';
import type { HealthResponse } from '@ivy/ledger';

export function createHealthRouter(): Router {
  const router = Router();

  router.get('/', (_req, res) => {
    const payload: HealthResponse = {
      status: 'ok',
      service: 'kettle-express',
      timestamp: new Date().toISOString(),
    };
    res.json(payload);
  });

  return router;
}
