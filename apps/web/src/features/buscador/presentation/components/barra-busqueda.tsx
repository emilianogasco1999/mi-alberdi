'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { Briefcase, Check, Search, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  ETIQUETA_TIPO_BUSQUEDA,
  TIPOS_BUSQUEDA,
  type TipoBusquedaHome,
} from '../../domain/constants/tipo-busqueda';
import { useBusquedaUrl } from '../hooks/use-busqueda-url';

const DEBOUNCE_MS = 300;
const MAX_CARACTERES = 100;

export function BarraBusqueda() {
  const { q, tipo, abierto, actualizar } = useBusquedaUrl();
  const [texto, setTexto] = useState(q);

  useEffect(() => {
    setTexto((actual) => (actual.trim() === q ? actual : q));
  }, [q]);

  useEffect(() => {
    const limpio = texto.trim();
    if (limpio === q) return;

    const id = setTimeout(() => actualizar(limpio, tipo, abierto), DEBOUNCE_MS);
    return () => clearTimeout(id);
  }, [texto, q, tipo, abierto, actualizar]);

  const buscarYa = (evento: FormEvent) => {
    evento.preventDefault();
    actualizar(texto.trim(), tipo, abierto);
  };

  return (
    <form
      role="search"
      onSubmit={buscarYa}
      className="mx-auto flex w-full max-w-[900px] flex-col gap-2 rounded-panel border border-hairline bg-white p-2 sm:grid sm:grid-cols-2 sm:gap-2 lg:flex lg:flex-row lg:items-center lg:gap-0 lg:rounded-full lg:p-2"
    >
      {/* Campo 1: Buscar local */}
      <div className="flex min-w-0 flex-[1.5] items-center gap-2.5 px-3 py-1.5 sm:col-span-2 lg:col-span-1 lg:px-4">
        <Search className="h-[18px] w-[18px] shrink-0 text-muted" aria-hidden="true" />
        <label htmlFor="buscador-negocios" className="sr-only">
          Buscar local
        </label>
        <input
          id="buscador-negocios"
          type="search"
          value={texto}
          onChange={(evento) => setTexto(evento.target.value)}
          maxLength={MAX_CARACTERES}
          placeholder="Buscar local..."
          autoComplete="off"
          className="min-w-0 flex-1 bg-transparent py-1.5 text-sm text-ink outline-none placeholder:text-muted sm:text-[15px] [&::-webkit-search-cancel-button]:hidden"
        />
        {texto && (
          <button
            type="button"
            onClick={() => setTexto('')}
            aria-label="Borrar búsqueda"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-muted transition-colors hover:bg-surface-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}
      </div>

      <span className="hidden h-7 w-px shrink-0 bg-hairline lg:block" aria-hidden="true" />

      {/* Campo 2: Rubros (Select) */}
      <div className="flex min-w-0 flex-1 items-center gap-2 border-t border-surface-soft px-3 py-1.5 sm:border-t-0 lg:px-4">
        <Briefcase className="h-[18px] w-[18px] shrink-0 text-muted" aria-hidden="true" />
        <Select
          value={tipo}
          onValueChange={(valor) => actualizar(texto.trim(), valor as TipoBusquedaHome, abierto)}
        >
          <SelectTrigger aria-label="Filtrar por rubro" className={tipo === 'todos' ? 'text-muted' : 'font-medium text-ink'}>
            <SelectValue>{tipo === 'todos' ? 'Rubros' : ETIQUETA_TIPO_BUSQUEDA[tipo]}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            {TIPOS_BUSQUEDA.map((opcion) => (
              <SelectItem key={opcion} value={opcion}>
                {ETIQUETA_TIPO_BUSQUEDA[opcion]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <span className="hidden h-7 w-px shrink-0 bg-hairline lg:block" aria-hidden="true" />

      {/* Campo 3: Abierto ahora + Botón Buscar */}
      <div className="flex items-center justify-between gap-2 pt-1 sm:col-span-2 lg:col-span-1 lg:justify-end lg:pl-2 lg:pt-0">
        <button
          type="button"
          aria-pressed={abierto}
          onClick={() => actualizar(texto.trim(), tipo, !abierto)}
          className={
            abierto
              ? 'inline-flex min-h-[40px] flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-surface-soft px-4 py-2 text-sm font-semibold text-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary lg:flex-none'
              : 'inline-flex min-h-[40px] flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full border border-hairline bg-white px-4 py-2 text-sm font-medium text-muted transition-colors hover:bg-surface-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary lg:flex-none'
          }
        >
          <span
            aria-hidden="true"
            className={
              abierto
                ? 'flex h-4 w-4 shrink-0 items-center justify-center rounded-[4px] border border-primary bg-primary text-white'
                : 'flex h-4 w-4 shrink-0 items-center justify-center rounded-[4px] border border-hairline bg-white'
            }
          >
            {abierto && <Check className="h-3 w-3" strokeWidth={3} />}
          </span>
          <span>Abierto ahora</span>
        </button>

        <Button
          type="submit"
          className="h-[42px] shrink-0 rounded-full px-6 text-sm font-medium"
        >
          Buscar
        </Button>
      </div>
    </form>
  );
}
