import type { ItemBusquedaNegocioDTO, PaginacionDTO } from '@mi-alberdi/shared';
import type { TipoBusquedaHome } from '../constants/tipo-busqueda';

export interface BuscarNegociosParams {
  q: string;
  tipo: TipoBusquedaHome;
  abierto?: boolean;
  page: number;
  limit?: number;
  signal?: AbortSignal;
}

export interface ResultadoNegocios {
  negocios: ItemBusquedaNegocioDTO[];
  paginacion: PaginacionDTO;
}

export interface INegociosBusquedaRepository {
  buscar(params: BuscarNegociosParams): Promise<ResultadoNegocios>;
}
