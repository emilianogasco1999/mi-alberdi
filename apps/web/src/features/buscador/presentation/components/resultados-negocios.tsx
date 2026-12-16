'use client';

import { AlertCircle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useBuscarNegocios } from '../hooks/use-buscar-negocios';
import { useBusquedaUrl } from '../hooks/use-busqueda-url';
import { NegocioCard } from './negocio-card';
import { NegocioCardSkeleton } from './negocio-card-skeleton';
import { ResultadosVacio } from './resultados-vacio';

const CANTIDAD_SKELETONS = 8;
const GRILLA = 'grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4';

export function GrillaSkeleton() {
  return (
    <div className={GRILLA} aria-busy="true" aria-label="Cargando negocios">
      {Array.from({ length: CANTIDAD_SKELETONS }, (_, indice) => (
        <NegocioCardSkeleton key={indice} />
      ))}
    </div>
  );
}

export function ResultadosNegocios() {
  const { q, tipo, abierto, actualizar } = useBusquedaUrl();
  const consulta = useBuscarNegocios(q, tipo, abierto);

  const limpiarFiltros = () => actualizar('', 'todos', false);

  if (consulta.isPending) return <GrillaSkeleton />;

  if (consulta.isError) {
    return (
      <div
        role="alert"
        className="mx-auto flex max-w-md flex-col items-center gap-3 rounded-panel border border-hairline bg-surface-faint px-6 py-12 text-center"
      >
        <AlertCircle className="h-6 w-6 text-rubro-gastronomia" aria-hidden="true" />
        <h3 className="font-display text-xl font-semibold text-ink">No pudimos cargar los negocios</h3>
        <p className="text-sm text-muted">Revisá tu conexión e intentá de nuevo.</p>
        <Button type="button" onClick={() => consulta.refetch()}>
          Reintentar
        </Button>
      </div>
    );
  }

  const negocios = consulta.data.pages.flatMap((pagina) => pagina.negocios);
  const total = consulta.data.pages[0]?.paginacion.total ?? 0;

  if (negocios.length === 0) {
    return (
      <ResultadosVacio
        hayFiltros={q !== '' || tipo !== 'todos' || abierto}
        onLimpiar={limpiarFiltros}
      />
    );
  }

  return (
    <div className="space-y-6">
      <p role="status" className="text-sm text-muted">
        {total === 1 ? '1 resultado' : `${total} resultados`}
      </p>

      <ul className={GRILLA}>
        {negocios.map((negocio) => (
          <li key={negocio.id} className="flex">
            <NegocioCard negocio={negocio} />
          </li>
        ))}
      </ul>

      {consulta.hasNextPage && (
        <div className="flex justify-center">
          <Button
            type="button"
            variant="outline"
            disabled={consulta.isFetchingNextPage}
            onClick={() => consulta.fetchNextPage()}
          >
            {consulta.isFetchingNextPage ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-label="Cargando más negocios" />
            ) : (
              'Ver más negocios'
            )}
          </Button>
        </div>
      )}
    </div>
  );
}
