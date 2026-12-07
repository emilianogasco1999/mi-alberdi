import { cache } from 'react';
import { ObtenerFichaComercioUseCase } from '../../application/use-cases/obtener-ficha-comercio.use-case';
import { NegocioPublicoRepositoryImpl } from '../../infrastructure/repositories/negocio-publico.repository.impl';

/** Memoized per request so `generateMetadata` and the page share a single API call. */
export const getFichaComercio = cache((slug: string) =>
  new ObtenerFichaComercioUseCase(new NegocioPublicoRepositoryImpl()).execute(slug),
);
