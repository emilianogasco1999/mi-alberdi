import { Prisma } from '@prisma/client';
import {
  ESTADOS_CUENTA,
  ROLES_USUARIO,
  type RolUsuario,
  type UsuarioPublicoDto,
} from '@mi-alberdi/shared';
import { prisma } from '@core/infrastructure/database/prisma.service.js';
import type {
  ActualizarPerfilData,
  IPerfilRepository,
} from '../../domain/ports/perfil.repository.port.js';

const PERFIL_PUBLICO_SELECT = {
  id: true,
  name: true,
  email: true,
  telefono: true,
  image: true,
  role: true,
  banned: true,
  puedeProbarPremium: true,
  createdAt: true,
  updatedAt: true,
} as const;

type PrismaUserPublicRow = Prisma.UserGetPayload<{
  select: typeof PERFIL_PUBLICO_SELECT;
}>;

const mapToUsuarioPublicoDto = (user: PrismaUserPublicRow): UsuarioPublicoDto => ({
  id: user.id,
  nombre: user.name,
  apellido: null,
  email: user.email,
  telefono: user.telefono ?? null,
  avatarUrl: user.image ?? null,
  rol: (user.role ?? ROLES_USUARIO.VECINO) as RolUsuario,
  estado: user.banned ? ESTADOS_CUENTA.SUSPENDIDO : ESTADOS_CUENTA.ACTIVO,
  puedeProbarPremium: user.puedeProbarPremium,
  creadoEn: user.createdAt,
  actualizadoEn: user.updatedAt,
});

/**
 * Repositorio Prisma para la consulta y edición del perfil propio del usuario.
 */
export class PrismaPerfilRepository implements IPerfilRepository {
  async findById(userId: string): Promise<UsuarioPublicoDto | null> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: PERFIL_PUBLICO_SELECT,
    });

    if (!user) {
      return null;
    }

    return mapToUsuarioPublicoDto(user);
  }

  async updateProfile(
    userId: string,
    data: ActualizarPerfilData,
  ): Promise<UsuarioPublicoDto | null> {
    const updateData: Prisma.UserUpdateInput = {};

    if (data.nombre !== undefined) {
      updateData.name = data.nombre;
    }
    if (data.telefono !== undefined) {
      updateData.telefono = data.telefono;
    }

    try {
      const updated = await prisma.user.update({
        where: { id: userId },
        data: updateData,
        select: PERFIL_PUBLICO_SELECT,
      });

      return mapToUsuarioPublicoDto(updated);
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        return null;
      }
      throw error;
    }
  }
}
