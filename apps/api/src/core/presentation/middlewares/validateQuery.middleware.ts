import { Request, Response, NextFunction } from 'express';
import { ZodSchema } from 'zod';
import { resError } from '../utils/resError.js';

/**
 * Validates `req.query` against a Zod schema and answers 400 (same envelope as `validateRequest`).
 * Controllers keep parsing the query themselves to get the coerced, typed values.
 */
export const validateQuery = (schema: ZodSchema) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.query);
    if (result.success) {
      next();
      return;
    }

    const formattedErrors = result.error.errors.map((issue) => ({
      field: issue.path.join('.'),
      message: issue.message,
    }));
    resError(res, 400, 'Parámetros de consulta inválidos', 'VALIDATION_ERROR', formattedErrors);
  };
};
