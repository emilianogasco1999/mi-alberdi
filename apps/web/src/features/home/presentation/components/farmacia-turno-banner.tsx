'use client';

import Link from 'next/link';
import { BriefcaseMedical, Phone } from 'lucide-react';
import { formatearFechaLargaEs } from '@/features/farmacias-turno/domain/utils/fechas-turno.util';
import { useFarmaciasTurno } from '@/features/farmacias-turno/presentation/hooks/use-farmacias-turno';

export function FarmaciaTurnoBanner() {
  const { data, isPending, isError } = useFarmaciasTurno();

  const farmaciaPrincipal = data?.farmacias[0] ?? null;
  const farmaciasExtra = data ? Math.max(data.farmacias.length - 1, 0) : 0;

  const eyebrow =
    data?.tituloFecha?.trim() ||
    (data?.fecha ? `Farmacias de turno · ${formatearFechaLargaEs(data.fecha)}` : 'Farmacias de turno');

  const detalleLinea = farmaciaPrincipal
    ? [
        farmaciaPrincipal.domicilio || 'Juan Bautista Alberdi',
        farmaciaPrincipal.telefono ? `Tel: ${farmaciaPrincipal.telefono}` : null,
      ]
        .filter(Boolean)
        .join(' · ')
    : null;

  return (
    <section
      id="farmacias"
      aria-labelledby="farmacia-turno-titulo"
      className="mx-auto max-w-6xl scroll-mt-20 px-4 py-8 sm:px-6 sm:py-12"
    >
      <div className="mx-auto flex max-w-[960px] flex-col gap-5 rounded-panel border border-hairline bg-cream-light p-5 sm:p-7 md:flex-row md:items-center md:justify-between lg:px-8">
        <div className="flex min-w-0 items-start gap-4 sm:items-center">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary text-white">
            <BriefcaseMedical className="h-5 w-5" aria-hidden="true" />
          </span>

          {isPending && !isError ? (
            <div className="min-w-0 flex-1 space-y-2" aria-busy="true" aria-label="Cargando farmacia de turno">
              <div className="h-3 w-44 animate-pulse rounded bg-hairline/80" />
              <div className="h-5 w-56 animate-pulse rounded bg-hairline/80" />
              <div className="h-3.5 w-64 max-w-full animate-pulse rounded bg-hairline/60" />
            </div>
          ) : farmaciaPrincipal ? (
            <div className="min-w-0 space-y-0.5">
              <p className="text-xs font-semibold text-primary">{eyebrow}</p>
              <h2
                id="farmacia-turno-titulo"
                className="font-display text-xl font-bold leading-[1.2] text-ink"
              >
                {farmaciaPrincipal.nombre}
              </h2>
              <p className="text-xs text-muted sm:text-sm">
                {detalleLinea}
                {farmaciasExtra > 0 ? (
                  <span className="font-medium text-ink-soft">
                    {' '}
                    · y {farmaciasExtra} más de turno hoy
                  </span>
                ) : null}
              </p>
            </div>
          ) : (
            <div className="min-w-0 space-y-0.5">
              <p className="text-xs font-semibold text-primary">Farmacias de turno</p>
              <h2
                id="farmacia-turno-titulo"
                className="font-display text-xl font-bold leading-[1.2] text-ink"
              >
                {isError
                  ? 'No pudimos consultar el turno ahora'
                  : 'Todavía no hay turnos cargados para hoy'}
              </h2>
              <p className="text-xs text-muted sm:text-sm">
                Podés revisar los próximos días o volver a intentar en unos minutos.
              </p>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:gap-3 md:shrink-0">
          {farmaciaPrincipal?.telefonoHref ? (
            <a
              href={farmaciaPrincipal.telefonoHref}
              className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-full border border-hairline bg-white/80 px-5 py-2 text-sm font-medium text-ink-soft transition-colors hover:bg-white hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <Phone className="h-4 w-4" aria-hidden="true" />
              Llamar
            </a>
          ) : (
            <a
              href="#contacto"
              className="inline-flex min-h-[42px] items-center justify-center rounded-full border border-hairline bg-white/80 px-5 py-2 text-sm font-medium text-ink-soft transition-colors hover:bg-white hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              Reportar horario
            </a>
          )}
          <Link
            href="/farmacias"
            className="inline-flex min-h-[42px] items-center justify-center rounded-full bg-primary px-6 py-2 text-sm font-medium text-white transition-colors hover:bg-primary-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          >
            Ver farmacias
          </Link>
        </div>
      </div>
    </section>
  );
}
