import type { NegocioPublicoDTO } from '@mi-alberdi/shared';
import type { INegocioPublicoRepository } from '../../domain/repositories/negocio-publico.repository.interface';

export class ObtenerFichaComercioUseCase {
  constructor(private readonly repository: INegocioPublicoRepository) {}

  execute(slug: string): Promise<NegocioPublicoDTO | null> {
    return this.repository.getBySlug(slug);
  }
}
