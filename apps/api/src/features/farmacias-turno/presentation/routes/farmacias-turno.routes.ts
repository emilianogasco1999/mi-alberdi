import { Router } from 'express';
import {
  ConsultarFarmaciasTurnoQuerySchema,
  SincronizarFarmaciasTurnoBodySchema,
} from '@mi-alberdi/shared';
import { catchedAsync } from '@core/presentation/utils/catchedAsync.js';
import { validateQuery } from '@core/presentation/middlewares/validateQuery.middleware.js';
import { validateRequest } from '@core/presentation/middlewares/validateRequest.middleware.js';
import { FarmaciasTurnoController } from '../controllers/farmacias-turno.controller.js';
import { requireAdminOrCronSecret } from '../middlewares/require-admin-or-cron.middleware.js';

export const FarmaciasTurnoRoutes = (): Router => {
  const router = Router();
  const controller = new FarmaciasTurnoController();

  router.get(
    '/',
    validateQuery(ConsultarFarmaciasTurnoQuerySchema),
    catchedAsync(controller.obtener),
  );

  router.post(
    '/sincronizar',
    requireAdminOrCronSecret,
    validateRequest(SincronizarFarmaciasTurnoBodySchema),
    catchedAsync(controller.sincronizar),
  );

  return router;
};
