import { Request, Response } from 'express';
import { response } from '@core/presentation/utils/response.js';
import { usuariosMessages } from '../../domain/constants/usuarios.messages.js';
import type { IPerfilRepository } from '../../domain/ports/perfil.repository.port.js';
import { ObtenerPerfilUseCase } from '../../application/use-cases/obtener-perfil.use-case.js';
import { ActualizarPerfilUseCase } from '../../application/use-cases/actualizar-perfil.use-case.js';
import { PrismaPerfilRepository } from '../../infrastructure/repositories/prisma-perfil.repository.js';

export class PerfilController {
  private readonly obtenerPerfilUseCase: ObtenerPerfilUseCase;
  private readonly actualizarPerfilUseCase: ActualizarPerfilUseCase;

  constructor(perfilRepository?: IPerfilRepository) {
    const repo = perfilRepository ?? new PrismaPerfilRepository();
    this.obtenerPerfilUseCase = new ObtenerPerfilUseCase(repo);
    this.actualizarPerfilUseCase = new ActualizarPerfilUseCase(repo);
  }

  obtenerPerfil = async (req: Request, res: Response): Promise<void> => {
    const perfil = await this.obtenerPerfilUseCase.execute(req.user!.id);
    response(
      res,
      usuariosMessages.perfilObtenido.statusCode,
      usuariosMessages.perfilObtenido.message,
      perfil,
    );
  };

  actualizarPerfil = async (req: Request, res: Response): Promise<void> => {
    const perfil = await this.actualizarPerfilUseCase.execute(
      req.user!.id,
      req.body,
    );
    response(
      res,
      usuariosMessages.perfilActualizado.statusCode,
      usuariosMessages.perfilActualizado.message,
      perfil,
    );
  };
}
