import type { UsuarioPublicoDto } from '@mi-alberdi/shared';
import { NotFoundError } from '@core/domain/errors/appErrors.js';
import { usuariosMessages } from '../../domain/constants/usuarios.messages.js';
import type { IPerfilRepository } from '../../domain/ports/perfil.repository.port.js';

/**
 * Caso de uso para obtener el perfil público del usuario autenticado.
 */
export class ObtenerPerfilUseCase {
  constructor(private readonly perfilRepository: IPerfilRepository) {}

  async execute(userId: string): Promise<UsuarioPublicoDto> {
    const perfil = await this.perfilRepository.findById(userId);

    if (!perfil) {
      throw NotFoundError(usuariosMessages.usuarioNoEncontrado.message);
    }

    return perfil;
  }
}
