'use client';

import Link from 'next/link';
import { AlertCircle, Plus, Store } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useMisNegocios } from '../hooks/use-negocios-gestion';
import { NegocioPropioCard } from './negocio-propio-card';

const GRILLA = 'grid gap-4 sm:grid-cols-2 lg:grid-cols-3';

function BotonAgregar() {
  return (
    <Button asChild>
      <Link href="/dashboard/negocios/nuevo">
        <Plus className="h-4 w-4" aria-hidden="true" />
        Agregar nuevo comercio
      </Link>
    </Button>
  );
}

function TarjetaSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex flex-col overflow-hidden rounded-card border border-hairline bg-white motion-safe:animate-pulse"
    >
      <div className="h-36 bg-hairline" />
      <div className="space-y-2.5 p-4 pt-0">
        <div className="-mt-6 h-12 w-12 rounded-lg border border-hairline bg-surface-soft" />
        <div className="h-4 w-3/4 rounded-chip bg-surface-soft" />
        <div className="h-3 w-1/2 rounded-chip bg-surface-soft" />
        <div className="flex gap-2 pt-2.5">
          <div className="h-9 flex-1 rounded-full bg-surface-soft" />
          <div className="h-9 flex-1 rounded-full bg-surface-soft" />
        </div>
      </div>
    </div>
  );
}

export function MisNegocios() {
  const consulta = useMisNegocios();

  if (consulta.isPending) {
    return (
      <div className={GRILLA} aria-busy="true" aria-label="Cargando tus negocios">
        {Array.from({ length: 3 }, (_, indice) => (
          <TarjetaSkeleton key={indice} />
        ))}
      </div>
    );
  }

  if (consulta.isError) {
    return (
      <div
        role="alert"
        className="mx-auto flex max-w-md flex-col items-center gap-3 rounded-panel border border-hairline bg-surface-faint px-6 py-12 text-center"
      >
        <AlertCircle className="h-6 w-6 text-rubro-gastronomia" aria-hidden="true" />
        <h3 className="font-display text-xl font-semibold text-ink">No pudimos cargar tus negocios</h3>
        <p className="text-sm text-muted">Revisá tu conexión e intentá de nuevo.</p>
        <Button type="button" onClick={() => consulta.refetch()}>
          Reintentar
        </Button>
      </div>
    );
  }

  if (consulta.data.length === 0) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-3 rounded-panel border border-hairline bg-white px-6 py-12 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-cream text-primary">
          <Store className="h-6 w-6" aria-hidden="true" />
        </span>
        <h3 className="font-display text-xl font-semibold text-ink">Todavía no cargaste ningún negocio</h3>
        <p className="text-sm text-muted">
          Publicá tu comercio u oficio para que los vecinos de Alberdi lo encuentren y te contacten
          directo.
        </p>
        <BotonAgregar />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p role="status" className="text-sm text-muted">
          {consulta.data.length === 1 ? '1 negocio' : `${consulta.data.length} negocios`}
        </p>
        <BotonAgregar />
      </div>

      <ul className={GRILLA}>
        {consulta.data.map((negocio) => (
          <li key={negocio.id} className="flex">
            <NegocioPropioCard negocio={negocio} />
          </li>
        ))}
      </ul>
    </div>
  );
}
