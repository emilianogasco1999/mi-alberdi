'use client';

import Link from 'next/link';
import { AlertCircle } from 'lucide-react';
import { ROUTES } from '@/core/config/routes';
import { Button } from '@/components/ui/button';
import { Pagination } from '@/components/ui/pagination';
import {
  ETIQUETA_TIPO_BUSQUEDA,
  LIMITE_HOME,
  LIMITE_RESULTADOS,
} from '../../domain/constants/tipo-busqueda';
import { useBuscarNegocios } from '../hooks/use-buscar-negocios';
import { useBusquedaUrl } from '../hooks/use-busqueda-url';
import { NegocioCard } from './negocio-card';
import { NegocioCardSkeleton } from './negocio-card-skeleton';
import { ResultadosVacio } from './resultados-vacio';

const CANTIDAD_SKELETONS = 8;
const GRILLA = 'grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4';

interface GrillaSkeletonProps {
  cantidad?: number;
}

export function GrillaSkeleton({ cantidad = CANTIDAD_SKELETONS }: GrillaSkeletonProps) {
  return (
    <div className={GRILLA} aria-busy="true" aria-label="Cargando negocios">
      {Array.from({ length: cantidad }, (_, indice) => (
        <NegocioCardSkeleton key={indice} />
      ))}
    </div>
  );
}

interface ResultadosNegociosProps {
  modo?: 'home' | 'completo';
}

export function ResultadosNegocios({ modo = 'completo' }: ResultadosNegociosProps) {
  const { q, tipo, page, actualizar, cambiarPagina } = useBusquedaUrl();
  const esHome = modo === 'home';
  const limit = esHome ? LIMITE_HOME : LIMITE_RESULTADOS;
  const paginaActual = esHome ? 1 : page;

  const consulta = useBuscarNegocios({ q, tipo, page: paginaActual, limit });

  const limpiarFiltros = () => actualizar('', 'todos');

  if (consulta.isPending) return <GrillaSkeleton cantidad={limit} />;

  if (consulta.isError) {
    return (
      <div
        role="alert"
        className="mx-auto flex max-w-md flex-col items-center gap-3 rounded-panel border border-hairline bg-surface-faint px-6 py-12 text-center"
      >
        <AlertCircle className="h-6 w-6 text-rubro-gastronomia" aria-hidden="true" />
        <h3 className="font-display text-xl font-semibold text-ink">
          No pudimos cargar los negocios
        </h3>
        <p className="text-sm text-muted">Revisá tu conexión e intentá de nuevo.</p>
        <Button type="button" onClick={() => consulta.refetch()}>
          Reintentar
        </Button>
      </div>
    );
  }

  const { negocios, paginacion } = consulta.data;
  const total = paginacion.total;

  if (negocios.length === 0) {
    return (
      <div className="space-y-6">
        <ResultadosVacio hayFiltros={q !== '' || tipo !== 'todos'} onLimpiar={limpiarFiltros} />
        {esHome && (
          <div className="flex justify-center">
            <Button asChild variant="outline" className="rounded-full px-6">
              <Link href={ROUTES.negociosConFiltros(q, tipo)}>Ver más negocios</Link>
            </Button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <p role="status" className="text-sm text-muted">
        {total === 1 ? '1 resultado' : `${total} resultados`}
        {!esHome && tipo !== 'todos' ? ` · Filtro: ${ETIQUETA_TIPO_BUSQUEDA[tipo]}` : ''}
      </p>

      <ul className={GRILLA}>
        {negocios.map((negocio) => (
          <li key={negocio.id} className="flex">
            <NegocioCard negocio={negocio} />
          </li>
        ))}
      </ul>

      {esHome ? (
        <div className="flex justify-center pt-2">
          <Button asChild variant="outline" className="rounded-full px-6">
            <Link href={ROUTES.negociosConFiltros(q, tipo)}>Ver más negocios</Link>
          </Button>
        </div>
      ) : (
        <Pagination
          pagina={paginacion.page}
          totalPaginas={paginacion.totalPages}
          total={paginacion.total}
          limite={paginacion.limit}
          onPageChange={cambiarPagina}
        />
      )}
    </div>
  );
}
