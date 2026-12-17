'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { BuscarNegociosUseCase } from '../../application/use-cases/buscar-negocios.use-case';
import { LIMITE_RESULTADOS, type TipoBusquedaHome } from '../../domain/constants/tipo-busqueda';
import { NegociosBusquedaRepositoryImpl } from '../../infrastructure/repositories/negocios-busqueda.repository.impl';

const buscarNegocios = new BuscarNegociosUseCase(new NegociosBusquedaRepositoryImpl());

interface UseBuscarNegociosOptions {
  q: string;
  tipo: TipoBusquedaHome;
  abierto: boolean;
  page?: number;
  limit?: number;
}

/** Paged search driven by the URL (`q`, `tipo`, `abierto`, `page`); a new query resets to the first page. */
export function useBuscarNegocios({
  q,
  tipo,
  abierto,
  page = 1,
  limit = LIMITE_RESULTADOS,
}: UseBuscarNegociosOptions) {
  return useQuery({
    queryKey: ['buscar-negocios', q, tipo, abierto, page, limit],
    queryFn: ({ signal }) => buscarNegocios.execute({ q, tipo, abierto, page, limit, signal }),
    placeholderData: keepPreviousData,
  });
}
