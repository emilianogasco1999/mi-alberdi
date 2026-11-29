import { Router } from 'express';
import { buscarDescubrimientoSchema } from '@mi-alberdi/shared';
import { catchedAsync } from '@core/presentation/utils/catchedAsync.js';
import { validateQuery } from '@core/presentation/middlewares/validateQuery.middleware.js';
import { DescubrimientoController } from '../controllers/descubrimiento.controller.js';

export const DescubrimientoRoutes = (): Router => {
  const router = Router();
  const controller = new DescubrimientoController();

  router.get('/buscar', validateQuery(buscarDescubrimientoSchema), catchedAsync(controller.buscar));
  router.get('/destacados', catchedAsync(controller.getDestacadosPortada));

  return router;
};

