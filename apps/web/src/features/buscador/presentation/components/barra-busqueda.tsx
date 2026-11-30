'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { Search, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  ETIQUETA_TIPO_BUSQUEDA,
  TIPOS_BUSQUEDA,
  type TipoBusquedaHome,
} from '../../domain/constants/tipo-busqueda';
import { useBusquedaUrl } from '../hooks/use-busqueda-url';

const DEBOUNCE_MS = 300;
const MAX_CARACTERES = 100;

export function BarraBusqueda() {
  const { q, tipo, actualizar } = useBusquedaUrl();
  const [texto, setTexto] = useState(q);

  // Follow external URL changes (back/forward, "limpiar filtros") without clobbering typing:
  // trailing spaces typed by the user are kept while the trimmed value already matches.
  useEffect(() => {
    setTexto((actual) => (actual.trim() === q ? actual : q));
  }, [q]);

  // Debounced sync of the input with the URL.
  useEffect(() => {
    const limpio = texto.trim();
    if (limpio === q) return;

    const id = setTimeout(() => actualizar(limpio, tipo), DEBOUNCE_MS);
    return () => clearTimeout(id);
  }, [texto, q, tipo, actualizar]);

  const buscarYa = (evento: FormEvent) => {
    evento.preventDefault();
    actualizar(texto.trim(), tipo);
  };

  const elegirTipo = (nuevoTipo: TipoBusquedaHome) => actualizar(texto.trim(), nuevoTipo);

  return (
    <div className="space-y-4">
      <form
        role="search"
        onSubmit={buscarYa}
        className="flex items-center gap-2 rounded-full border border-hairline bg-white p-2 pl-5 transition-colors focus-within:border-primary"
      >
        <Search className="h-[18px] w-[18px] shrink-0 text-muted" aria-hidden="true" />
        <label htmlFor="buscador-negocios" className="sr-only">
          Buscar comercios y oficios por nombre o descripción
        </label>
        <input
          id="buscador-negocios"
          type="search"
          value={texto}
          onChange={(evento) => setTexto(evento.target.value)}
          maxLength={MAX_CARACTERES}
          placeholder="¿Qué estás buscando?"
          autoComplete="off"
          className="min-w-0 flex-1 bg-transparent py-2 text-base text-ink outline-none placeholder:text-muted [&::-webkit-search-cancel-button]:hidden"
        />
        {texto && (
          <button
            type="button"
            onClick={() => setTexto('')}
            aria-label="Borrar búsqueda"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-muted transition-colors hover:bg-surface-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
        <Button type="submit" className="shrink-0">
          Buscar
        </Button>
      </form>

      <div role="group" aria-label="Filtrar por tipo" className="flex flex-wrap gap-2">
        {TIPOS_BUSQUEDA.map((opcion) => {
          const activo = opcion === tipo;
          return (
            <button
              key={opcion}
              type="button"
              aria-pressed={activo}
              onClick={() => elegirTipo(opcion)}
              className={
                activo
                  ? 'h-9 rounded-full bg-primary px-5 text-sm font-medium text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2'
                  : 'h-9 rounded-full border border-outline bg-white px-5 text-sm font-medium text-ink-soft transition-colors hover:bg-surface-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2'
              }
            >
              {ETIQUETA_TIPO_BUSQUEDA[opcion]}
            </button>
          );
        })}
      </div>
    </div>
  );
}
