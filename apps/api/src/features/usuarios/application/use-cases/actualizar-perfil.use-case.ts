import type { ActualizarPerfilInput, UsuarioPublicoDto } from '@mi-alberdi/shared';
import { NotFoundError } from '@core/domain/errors/appErrors.js';
import { usuariosMessages } from '../../domain/constants/usuarios.messages.js';
import type {
  ActualizarPerfilData,
  IPerfilRepository,
} from '../../domain/ports/perfil.repository.port.js';

/**
 * Caso de uso para actualizar los datos editables del perfil propio (nombre y teléfono).
 */
export class ActualizarPerfilUseCase {
  constructor(private readonly perfilRepository: IPerfilRepository) {}

  async execute(
    userId: string,
    input: ActualizarPerfilInput,
  ): Promise<UsuarioPublicoDto> {
    const dataToUpdate: ActualizarPerfilData = {};

    if (input.nombre !== undefined) {
      dataToUpdate.nombre = input.nombre.trim();
    }

    if (input.telefono !== undefined) {
      dataToUpdate.telefono =
        typeof input.telefono === 'string' ? input.telefono.trim() : input.telefono;
    }

    const perfilActualizado = await this.perfilRepository.updateProfile(
      userId,
      dataToUpdate,
    );

    if (!perfilActualizado) {
      throw NotFoundError(usuariosMessages.usuarioNoEncontrado.message);
    }

    return perfilActualizado;
  }
}
