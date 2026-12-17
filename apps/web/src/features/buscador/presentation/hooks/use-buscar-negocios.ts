'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { BuscarNegociosUseCase } from '../../application/use-cases/buscar-negocios.use-case';
import { LIMITE_RESULTADOS, type TipoBusquedaHome } from '../../domain/constants/tipo-busqueda';
import { NegociosBusquedaRepositoryImpl } from '../../infrastructure/repositories/negocios-busqueda.repository.impl';

const buscarNegocios = new BuscarNegociosUseCase(new NegociosBusquedaRepositoryImpl());

/** Paged search driven by the URL (`q`, `tipo`, `abierto`); a new query resets to the first page. */
export function useBuscarNegocios(q: string, tipo: TipoBusquedaHome, abierto: boolean) {
  return useInfiniteQuery({
    queryKey: ['buscar-negocios', q, tipo, abierto],
    queryFn: ({ pageParam, signal }) =>
      buscarNegocios.execute({ q, tipo, abierto, page: pageParam, signal }),
    initialPageParam: 1,
    getNextPageParam: ({ paginacion }) =>
      paginacion.page < paginacion.totalPages ? paginacion.page + 1 : undefined,
  });
}
