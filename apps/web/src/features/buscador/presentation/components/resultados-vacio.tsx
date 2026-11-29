import { SearchX, Store } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ResultadosVacioProps {
  /** True when a text query or a type filter is active (so clearing it makes sense). */
  hayFiltros: boolean;
  onLimpiar: () => void;
}

export function ResultadosVacio({ hayFiltros, onLimpiar }: ResultadosVacioProps) {
  const Icono = hayFiltros ? SearchX : Store;

  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-3 rounded-panel border border-hairline bg-surface-faint px-6 py-12 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-cream text-primary">
        <Icono className="h-6 w-6" aria-hidden="true" />
      </span>
      <h3 className="font-display text-xl font-semibold text-ink">
        {hayFiltros ? 'No encontramos resultados para tu búsqueda' : 'Todavía no hay negocios cargados'}
      </h3>
      <p className="text-sm text-muted">
        {hayFiltros
          ? 'Probá con otra palabra, revisá la ortografía o buscá en todos los rubros.'
          : 'Muy pronto vas a encontrar acá los comercios y oficios de Alberdi.'}
      </p>
      {hayFiltros && (
        <Button type="button" onClick={onLimpiar} className="mt-1">
          Limpiar filtros
        </Button>
      )}
    </div>
  );
}
