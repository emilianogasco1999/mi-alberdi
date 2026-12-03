import { BriefcaseMedical } from 'lucide-react';
import { FARMACIA_TURNO_ACTUAL } from '../../domain/constants/home-sections';

export function FarmaciaTurnoBanner() {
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

          <div className="min-w-0 space-y-0.5">
            <p className="text-xs font-semibold text-primary">{FARMACIA_TURNO_ACTUAL.eyebrow}</p>
            <h2
              id="farmacia-turno-titulo"
              className="font-display text-xl font-bold leading-[1.2] text-ink"
            >
              {FARMACIA_TURNO_ACTUAL.nombre}
            </h2>
            <p className="text-xs text-muted sm:text-sm">
              {FARMACIA_TURNO_ACTUAL.direccion} · Tel: {FARMACIA_TURNO_ACTUAL.telefono}
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:gap-3 md:shrink-0">
          <a
            href="#contacto"
            className="inline-flex min-h-[42px] items-center justify-center rounded-full border border-hairline bg-white/80 px-5 py-2 text-sm font-medium text-ink-soft transition-colors hover:bg-white hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            Reportar horario
          </a>
          <a
            href={FARMACIA_TURNO_ACTUAL.telefonoHref}
            className="inline-flex min-h-[42px] items-center justify-center rounded-full bg-primary px-6 py-2 text-sm font-medium text-white transition-colors hover:bg-primary-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          >
            Ver farmacias
          </a>
        </div>
      </div>
    </section>
  );
}
