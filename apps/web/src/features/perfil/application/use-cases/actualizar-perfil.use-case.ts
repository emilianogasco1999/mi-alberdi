import type { ActualizarPerfilInput, UsuarioPublicoDto } from '@mi-alberdi/shared';
import type { IPerfilRepository } from '../../domain/repositories/perfil.repository.interface';

export class ActualizarPerfilUseCase {
  constructor(private readonly perfilRepository: IPerfilRepository) {}

  async execute(input: ActualizarPerfilInput): Promise<UsuarioPublicoDto> {
    return this.perfilRepository.actualizarPerfil(input);
  }
}
