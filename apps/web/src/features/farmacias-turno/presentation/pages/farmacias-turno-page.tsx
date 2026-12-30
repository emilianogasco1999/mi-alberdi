'use client';

import { useMemo, useState } from 'react';
import { BriefcaseMedical, CalendarDays, Info, RefreshCw } from 'lucide-react';
import { ROUTES } from '@/core/config/routes';
import { Breadcrumb } from '@/components/ui/breadcrumb';
import {
  formatearActualizadoEn,
  formatearFechaLargaEs,
  generarOpcionesFechasTurno,
  resolverEstadoVista,
} from '../../domain/utils/fechas-turno.util';
import { FarmaciaTurnoCard } from '../components/farmacia-turno-card';
import { useFarmaciasTurno } from '../hooks/use-farmacias-turno';
import { useFechaTurnoActual } from '../hooks/use-fecha-turno';

export function FarmaciasTurnoPage() {
  const turnoActual = useFechaTurnoActual();
  const opcionesFechas = useMemo(
    () => (turnoActual ? generarOpcionesFechasTurno(7, turnoActual) : []),
    [turnoActual],
  );
  const [fechaElegida, setFechaElegida] = useState<string | null>(null);
  // Si cambia el turno y la fecha elegida ya pasó, se vuelve al vigente.
  const fechaSeleccionada =
    opcionesFechas.find((o) => o.fecha === fechaElegida)?.fecha ?? opcionesFechas[0]?.fecha;

  const { data, isPending, isFetching, isError, refetch } = useFarmaciasTurno(fechaSeleccionada);
  const estado = resolverEstadoVista(data, isError);

  const opcionActiva = opcionesFechas.find((o) => o.fecha === fechaSeleccionada);
  const subtituloFecha =
    data?.tituloFecha?.trim() ||
    (fechaSeleccionada ? formatearFechaLargaEs(fechaSeleccionada) : 'Juan Bautista Alberdi');
  const actualizadoEn = formatearActualizadoEn(data?.actualizadoEn ?? null);

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="mb-6">
        <Breadcrumb
          items={[{ label: 'Inicio', href: ROUTES.home }, { label: 'Farmacias de turno' }]}
        />
      </div>

      <header className="mb-8 space-y-3">
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-wide text-primary">
          <BriefcaseMedical className="h-4 w-4" aria-hidden="true" />
          <span>Juan Bautista Alberdi</span>
        </div>
        <h1 className="font-display text-3xl font-bold leading-tight text-ink sm:text-4xl">
          Farmacias de turno
        </h1>
        <p className="max-w-2xl text-sm text-muted sm:text-base">{subtituloFecha}</p>
      </header>

      <section aria-label="Seleccionar fecha" className="mb-6">
        <div className="mb-2 flex items-center gap-2 text-xs font-medium text-muted">
          <CalendarDays className="h-4 w-4 text-primary" aria-hidden="true" />
          <span>Elegí el día</span>
        </div>
        <div className="flex gap-2 overflow-x-auto pb-2">
          {opcionesFechas.map((opcion) => {
            const activa = opcion.fecha === fechaSeleccionada;
            return (
              <button
                key={opcion.fecha}
                type="button"
                onClick={() => setFechaElegida(opcion.fecha)}
                aria-pressed={activa}
                className={`inline-flex min-h-10 shrink-0 items-center justify-center rounded-full border px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                  activa
                    ? 'border-primary bg-primary text-white'
                    : 'border-hairline bg-white text-ink-soft hover:border-primary/40 hover:text-primary'
                }`}
              >
                {opcion.etiquetaDia}
              </button>
            );
          })}
        </div>
      </section>

      {data?.avisoHorario ? (
        <aside className="mb-6 flex items-start gap-3 rounded-panel border border-hairline bg-cream-light p-4 text-sm text-ink-soft">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
          <p>{data.avisoHorario}</p>
        </aside>
      ) : null}

      <section aria-live="polite" aria-busy={isPending || isFetching}>
        {estado === 'cargando' ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 2 }).map((_, index) => (
              <div
                key={index}
                className="h-48 animate-pulse rounded-panel border border-hairline bg-cream-light/60"
              />
            ))}
          </div>
        ) : estado === 'error' ? (
          <div className="rounded-panel border border-hairline bg-cream-light p-6 text-center sm:p-8">
            <h2 className="font-display text-lg font-bold text-ink">
              No pudimos cargar las farmacias de turno
            </h2>
            <p className="mt-1 text-sm text-muted">
              Ocurrió un error al consultar el servidor. Intentá nuevamente en unos instantes.
            </p>
            <button
              type="button"
              onClick={() => refetch()}
              className="mt-4 inline-flex min-h-10.5 items-center justify-center gap-2 rounded-full bg-primary px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-primary-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              Reintentar
            </button>
          </div>
        ) : estado === 'lista' && data ? (
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {data.farmacias.map((farmacia) => (
                <FarmaciaTurnoCard key={farmacia.nombre} farmacia={farmacia} />
              ))}
            </div>
            {actualizadoEn ? (
              <p className="text-xs text-muted">
                Última actualización: {actualizadoEn} (hora de Tucumán)
              </p>
            ) : null}
          </div>
        ) : (
          <div className="rounded-panel border border-hairline bg-cream-light p-6 text-center sm:p-8">
            <h2 className="font-display text-lg font-bold text-ink">
              No hay turnos informados para{' '}
              {opcionActiva?.etiquetaCorta.toLowerCase() ?? 'esta fecha'}
            </h2>
            <p className="mt-1 text-sm text-muted">
              Todavía no encontramos farmacias publicadas para este día en Juan Bautista Alberdi.
            </p>
          </div>
        )}
      </section>
    </main>
  );
}
