import type { Prisma } from '@prisma/client';
import { ROLES_USUARIO } from '@mi-alberdi/shared';
import { prisma } from '@core/infrastructure/database/prisma.service.js';
import type { IRolUsuarioService } from '../../domain/ports/rol-usuario.service.port.js';

/**
 * Better Auth guarda el rol en `user.role` y lo lee de la base en cada request
 * (sin cookie cache), por lo que el cambio aplica de inmediato. El filtro por rol
 * hace la operación atómica y evita degradar a moderador o admin.
 */
export class PrismaRolUsuarioService implements IRolUsuarioService {
  async promoverVecinoAComerciante(usuarioId: string, tx?: unknown): Promise<void> {
    const client = (tx as Prisma.TransactionClient | undefined) ?? prisma;
    await client.user.updateMany({
      where: { id: usuarioId, role: ROLES_USUARIO.VECINO },
      data: { role: ROLES_USUARIO.COMERCIANTE },
    });
  }
}
