import type { NegocioPublicoDTO } from '@mi-alberdi/shared';

export interface INegocioPublicoRepository {
  /** Returns `null` when the business does not exist or is not publicly visible. */
  getBySlug(slug: string): Promise<NegocioPublicoDTO | null>;
}
