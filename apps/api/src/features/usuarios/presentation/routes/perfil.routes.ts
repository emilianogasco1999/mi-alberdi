import { Router, type RequestHandler } from 'express';
import { actualizarPerfilSchema } from '@mi-alberdi/shared';
import { authMiddleware } from '@core/presentation/middlewares/auth.middleware.js';
import { validateRequest } from '@core/presentation/middlewares/validateRequest.middleware.js';
import { catchedAsync } from '@core/presentation/utils/catchedAsync.js';
import type { IPerfilRepository } from '../../domain/ports/perfil.repository.port.js';
import { PerfilController } from '../controllers/perfil.controller.js';

export const PerfilRoutes = (
  perfilRepository?: IPerfilRepository,
  authMiddlewareOverride?: RequestHandler,
): Router => {
  const router = Router();
  const controller = new PerfilController(perfilRepository);
  const auth = authMiddlewareOverride ?? authMiddleware;

  // GET /api/usuarios/perfil
  router.get('/', auth, catchedAsync(controller.obtenerPerfil));

  // PATCH /api/usuarios/perfil
  router.patch(
    '/',
    auth,
    validateRequest(actualizarPerfilSchema),
    catchedAsync(controller.actualizarPerfil),
  );

  return router;
};
