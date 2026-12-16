'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { BuscarNegociosUseCase } from '../../application/use-cases/buscar-negocios.use-case';
import { LIMITE_RESULTADOS, type TipoBusquedaHome } from '../../domain/constants/tipo-busqueda';
import { NegociosBusquedaRepositoryImpl } from '../../infrastructure/repositories/negocios-busqueda.repository.impl';

const buscarNegocios = new BuscarNegociosUseCase(new NegociosBusquedaRepositoryImpl());

interface UseBuscarNegociosOptions {
  q: string;
  tipo: TipoBusquedaHome;
  page?: number;
  limit?: number;
}

/** Paged search driven by the URL (`q`, `tipo`, `page`). */
export function useBuscarNegocios({
  q,
  tipo,
  page = 1,
  limit = LIMITE_RESULTADOS,
}: UseBuscarNegociosOptions) {
  return useQuery({
    queryKey: ['buscar-negocios', q, tipo, page, limit],
    queryFn: ({ signal }) => buscarNegocios.execute({ q, tipo, page, limit, signal }),
    placeholderData: keepPreviousData,
  });
}
