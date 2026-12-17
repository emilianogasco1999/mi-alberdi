import { Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '@core/infrastructure/database/prisma.service.js';
import { response } from '@core/presentation/utils/response.js';
import { usuariosMessages } from '../../domain/constants/usuarios.messages.js';
import { CrearUsuarioComercianteUseCase } from '../../application/use-cases/crear-usuario-comerciante.use-case.js';
import { ResetPasswordAdminUseCase } from '../../application/use-cases/reset-password-admin.use-case.js';
import { BetterAuthService } from '../../infrastructure/adapters/better-auth-auth.service.js';
import type { IAuthService } from '../../domain/ports/auth.service.port.js';

const listarUsuariosQuerySchema = z.object({
  pagina: z.coerce.number().int().min(1).default(1),
  limite: z.coerce.number().int().min(1).max(50).default(10),
  q: z.string().trim().optional(),
});

export class UsuariosController {
  private readonly useCase: CrearUsuarioComercianteUseCase;
  private readonly resetPasswordUseCase: ResetPasswordAdminUseCase;

  constructor(authService?: IAuthService) {
    const service = authService ?? new BetterAuthService();
    this.useCase = new CrearUsuarioComercianteUseCase(service);
    this.resetPasswordUseCase = new ResetPasswordAdminUseCase(service);
  }

  listarUsuarios = async (req: Request, res: Response): Promise<void> => {
    const { pagina, limite, q } = listarUsuariosQuerySchema.parse(req.query);
    const skip = (pagina - 1) * limite;

    const where = q
      ? {
          OR: [
            { name: { contains: q, mode: 'insensitive' as const } },
            { email: { contains: q, mode: 'insensitive' as const } },
          ],
        }
      : undefined;

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          banned: true,
          createdAt: true,
          _count: { select: { negocios: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limite,
      }),
      prisma.user.count({ where }),
    ]);

    const items = users.map((u) => ({
      id: u.id,
      nombre: u.name,
      email: u.email,
      rol: u.role ?? 'vecino',
      activo: !u.banned,
      negociosCount: u._count.negocios,
      creadoEn: u.createdAt.toISOString(),
    }));

    const totalPaginas = Math.ceil(total / limite) || 1;

    response(
      res,
      usuariosMessages.listarExitoso.statusCode,
      usuariosMessages.listarExitoso.message,
      {
        items,
        paginacion: {
          pagina,
          limite,
          total,
          totalPaginas,
        },
      },
    );
  };

  crearComerciante = async (req: Request, res: Response): Promise<void> => {
    const usuario = await this.useCase.execute(req.body);
    response(
      res,
      usuariosMessages.crearExitoso.statusCode,
      usuariosMessages.crearExitoso.message,
      usuario,
    );
  };

  resetPasswordTemporal = async (req: Request, res: Response): Promise<void> => {
    const userId = String(req.params.id ?? '').trim();
    const result = await this.resetPasswordUseCase.execute(userId);
    response(
      res,
      usuariosMessages.resetPasswordExitoso.statusCode,
      usuariosMessages.resetPasswordExitoso.message,
      result,
    );
  };
}
