import type { NegocioPublicoDTO } from '@mi-alberdi/shared';
import { NotFoundError } from '@core/domain/errors/appErrors.js';
import type { INegociosRepository } from '../../domain/repositories/INegociosRepository.js';

export class GetNegocioPublicoUseCase {
  constructor(private readonly repository: INegociosRepository) {}

  /** Returns the public profile by UUID or slug; 404 if missing or not `activo`. */
  async execute(identificador: string): Promise<NegocioPublicoDTO> {
    const negocio = await this.repository.findPublico(identificador);
    if (!negocio) {
      throw NotFoundError('El perfil de negocio no fue encontrado');
    }

    return negocio;
  }
}
