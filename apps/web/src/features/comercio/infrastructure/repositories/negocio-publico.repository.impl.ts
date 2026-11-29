import type { ApiSuccessResponse, NegocioPublicoDTO } from '@mi-alberdi/shared';
import { API_ORIGIN } from '@/core/config/api-origin';
import type { INegocioPublicoRepository } from '../../domain/repositories/negocio-publico.repository.interface';

/** Seconds a public profile may be served from the Next.js cache before revalidating. */
const REVALIDATE_SECONDS = 60;

export class NegocioPublicoRepositoryImpl implements INegocioPublicoRepository {
  async getBySlug(slug: string): Promise<NegocioPublicoDTO | null> {
    const response = await fetch(
      `${API_ORIGIN}/api/negocios/publico/${encodeURIComponent(slug)}`,
      { next: { revalidate: REVALIDATE_SECONDS } },
    );

    if (response.status === 404) return null;
    if (!response.ok) {
      throw new Error(`No se pudo obtener la ficha del comercio (HTTP ${response.status})`);
    }

    const body = (await response.json()) as ApiSuccessResponse<NegocioPublicoDTO>;
    return body.data;
  }
}
