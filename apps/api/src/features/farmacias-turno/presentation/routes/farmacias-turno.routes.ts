import { Router } from 'express';
import { ConsultarFarmaciasTurnoQuerySchema } from '@mi-alberdi/shared';
import { catchedAsync } from '@core/presentation/utils/catchedAsync.js';
import { validateQuery } from '@core/presentation/middlewares/validateQuery.middleware.js';
import { FarmaciasTurnoController } from '../controllers/farmacias-turno.controller.js';

export const FarmaciasTurnoRoutes = (): Router => {
  const router = Router();
  const controller = new FarmaciasTurnoController();

  router.get(
    '/',
    validateQuery(ConsultarFarmaciasTurnoQuerySchema),
    catchedAsync(controller.obtener),
  );

  return router;
};
