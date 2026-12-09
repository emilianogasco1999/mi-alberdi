import {
  ESTADOS_CUENTA,
  ROLES_USUARIO,
  type RolUsuario,
  type UsuarioPublicoDto,
} from '@mi-alberdi/shared';
import type {
  ActualizarPerfilData,
  IPerfilRepository,
} from '../../domain/ports/perfil.repository.port.js';

export interface InMemoryRawUser {
  id: string;
  name: string;
  email: string;
  telefono: string | null;
  image: string | null;
  role: RolUsuario;
  banned: boolean;
  banReason: string | null;
  banExpires: Date | null;
  passwordHash: string;
  puedeProbarPremium: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const mapToPublicDto = (user: InMemoryRawUser): UsuarioPublicoDto => ({
  id: user.id,
  nombre: user.name,
  apellido: null,
  email: user.email,
  telefono: user.telefono,
  avatarUrl: user.image,
  rol: user.role,
  estado: user.banned ? ESTADOS_CUENTA.SUSPENDIDO : ESTADOS_CUENTA.ACTIVO,
  puedeProbarPremium: user.puedeProbarPremium,
  creadoEn: user.createdAt,
  actualizadoEn: user.updatedAt,
});

/**
 * Repositorio en memoria de IPerfilRepository para pruebas unitarias e integración sin DB.
 */
export class InMemoryPerfilRepository implements IPerfilRepository {
  private readonly users = new Map<string, InMemoryRawUser>();

  seedUser(
    overrides: Partial<InMemoryRawUser> & { id: string; email: string },
  ): InMemoryRawUser {
    const now = new Date();
    const user: InMemoryRawUser = {
      name: 'Usuario Demo',
      telefono: null,
      image: null,
      role: ROLES_USUARIO.VECINO,
      banned: false,
      banReason: null,
      banExpires: null,
      passwordHash: '$2b$10$hashedpassworddemo',
      puedeProbarPremium: true,
      createdAt: now,
      updatedAt: now,
      ...overrides,
    };
    this.users.set(user.id, user);
    return user;
  }

  getRawUser(userId: string): InMemoryRawUser | undefined {
    return this.users.get(userId);
  }

  clear(): void {
    this.users.clear();
  }

  async findById(userId: string): Promise<UsuarioPublicoDto | null> {
    const user = this.users.get(userId);
    if (!user) {
      return null;
    }
    return mapToPublicDto(user);
  }

  async updateProfile(
    userId: string,
    data: ActualizarPerfilData,
  ): Promise<UsuarioPublicoDto | null> {
    const existing = this.users.get(userId);
    if (!existing) {
      return null;
    }

    const updated: InMemoryRawUser = {
      ...existing,
      name: data.nombre !== undefined ? data.nombre : existing.name,
      telefono: data.telefono !== undefined ? data.telefono : existing.telefono,
      updatedAt: new Date(),
    };

    this.users.set(userId, updated);
    return mapToPublicDto(updated);
  }
}
