import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import { envs } from '@config/environment.js';
import { createError } from '@core/domain/errors/appErrors.js';
import { requireAuth } from '@core/presentation/middlewares/auth.middleware.js';
import { requireRole } from '@core/presentation/middlewares/permission.middleware.js';
import { farmaciasTurnoMessages } from '../../domain/constants/farmacias-turno.messages.js';

function compararSecretoSeguro(recibido: string, esperado: string): boolean {
  const bufRecibido = Buffer.from(recibido, 'utf8');
  const bufEsperado = Buffer.from(esperado, 'utf8');
  if (bufRecibido.length !== bufEsperado.length) {
    return false;
  }
  return crypto.timingSafeEqual(bufRecibido, bufEsperado);
}

/**
 * Permite acceso si:
 * 1. Se envía `x-cron-secret` coincidente con `CRON_SECRET` (si está configurado en entorno), o
 * 2. El usuario tiene sesión válida de Better Auth con rol `admin` o `moderador`.
 */
export const requireAdminOrCronSecret = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  const cronHeader = req.headers['x-cron-secret'];
  const providedSecret = Array.isArray(cronHeader) ? cronHeader[0] : cronHeader;
  const expectedSecret = envs.CRON_SECRET.trim();

  if (providedSecret && expectedSecret) {
    if (compararSecretoSeguro(providedSecret, expectedSecret)) {
      return next();
    }
    return next(
      createError(
        farmaciasTurnoMessages.cronUnauthorized.message,
        farmaciasTurnoMessages.cronUnauthorized.statusCode,
        farmaciasTurnoMessages.cronUnauthorized.code,
      ),
    );
  }

  void requireAuth(req, res, (authError?: unknown) => {
    if (authError) {
      return next(authError);
    }
    return requireRole(['admin', 'moderador'])(req, res, next);
  });
};
