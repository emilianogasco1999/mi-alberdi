import type { UsuarioPublicoDto } from '@mi-alberdi/shared';
import type { IPerfilRepository } from '../../domain/repositories/perfil.repository.interface';

export class ObtenerPerfilUseCase {
  constructor(private readonly perfilRepository: IPerfilRepository) {}

  async execute(): Promise<UsuarioPublicoDto> {
    return this.perfilRepository.obtenerPerfil();
  }
}
