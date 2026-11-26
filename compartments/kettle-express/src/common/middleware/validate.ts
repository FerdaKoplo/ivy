import type { NextFunction, Request, Response } from 'express';
import { z, type ZodSchema } from 'zod';
import { HttpError } from '../errors/http-error.js';

const uuidSchema = z.string().uuid('Invalid UUID parameter');

/**
 * Validates `req.body` against a shared @ivy/ledger Zod schema.
 */
export function validateBody<T>(schema: ZodSchema<T>) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      next(
        new HttpError(
          400,
          'Validation failed',
          'VALIDATION_ERROR',
          result.error.issues.map((issue) => ({
            path: issue.path.join('.'),
            message: issue.message,
          })),
        ),
      );
      return;
    }
    req.body = result.data;
    next();
  };
}

/**
 * Validates `req.params[paramName]` as a UUID.
 */
export function validateUuidParam(paramName = 'id') {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = uuidSchema.safeParse(req.params[paramName]);
    if (!result.success) {
      next(
        new HttpError(400, `Invalid ${paramName} parameter`, 'INVALID_PARAM'),
      );
      return;
    }
    next();
  };
}
