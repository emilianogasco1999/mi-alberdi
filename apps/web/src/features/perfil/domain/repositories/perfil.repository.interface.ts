import type { ActualizarPerfilInput, UsuarioPublicoDto } from '@mi-alberdi/shared';

export interface IPerfilRepository {
  obtenerPerfil(): Promise<UsuarioPublicoDto>;
  actualizarPerfil(input: ActualizarPerfilInput): Promise<UsuarioPublicoDto>;
}
