import type { ApiSuccessResponse, ResultadoBusquedaDTO } from '@mi-alberdi/shared';
import { LIMITE_RESULTADOS, TIPOS_PERFIL_POR_TIPO } from '../../domain/constants/tipo-busqueda';
import type {
  BuscarNegociosParams,
  INegociosBusquedaRepository,
  ResultadoNegocios,
} from '../../domain/repositories/negocios-busqueda.repository.interface';

/**
 * Public search. It uses same-origin `/api/*` (rewritten to the Express API by next.config.ts),
 * so it needs no CORS and sends no credentials.
 */
export class NegociosBusquedaRepositoryImpl implements INegociosBusquedaRepository {
  async buscar({
    q,
    tipo,
    abierto,
    page,
    limit,
    signal,
  }: BuscarNegociosParams): Promise<ResultadoNegocios> {
    const params = new URLSearchParams({
      tipo: 'negocios',
      page: String(page),
      limit: String(limit ?? LIMITE_RESULTADOS),
    });
    if (q) params.set('q', q);
    if (abierto) params.set('abiertoAhora', 'true');

    const tiposPerfil = TIPOS_PERFIL_POR_TIPO[tipo];
    if (tiposPerfil) params.set('tipoPerfil', tiposPerfil.join(','));

    const response = await fetch(`/api/descubrimiento/buscar?${params.toString()}`, { signal });
    if (!response.ok) {
      throw new Error(`No se pudo buscar negocios (HTTP ${response.status})`);
    }

    const body = (await response.json()) as ApiSuccessResponse<ResultadoBusquedaDTO>;
    return { negocios: body.data.negocios, paginacion: body.data.paginacion };
  }
}
