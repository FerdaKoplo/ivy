import type { ApiError } from '@ivy/ledger';
import type { NextFunction, Request, Response } from 'express';
import { HttpError } from '../errors/http-error.js';

export function notFoundHandler(_req: Request, _res: Response, next: NextFunction): void {
  next(new HttpError(404, 'Route not found', 'NOT_FOUND'));
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (err instanceof HttpError) {
    const body: ApiError = {
      statusCode: err.statusCode,
      message: err.message,
      ...(err.code ? { code: err.code } : {}),
      ...(err.issues ? { issues: err.issues } : {}),
    };
    res.status(err.statusCode).json(body);
    return;
  }

  const body: ApiError = {
    statusCode: 500,
    message: err instanceof Error ? err.message : 'Internal server error',
    code: 'INTERNAL_ERROR',
  };
  res.status(500).json(body);
}
