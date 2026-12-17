import type { UsuarioPublicoDto } from '@mi-alberdi/shared';

export interface ActualizarPerfilData {
  nombre?: string;
  telefono?: string | null;
}

export interface IPerfilRepository {
  findById(userId: string): Promise<UsuarioPublicoDto | null>;
  updateProfile(
    userId: string,
    data: ActualizarPerfilData,
  ): Promise<UsuarioPublicoDto | null>;
}
