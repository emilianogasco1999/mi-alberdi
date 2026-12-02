import { Phone, ShieldCheck } from 'lucide-react';
import { EMERGENCIAS } from '../../domain/constants/emergencias';

export function EmergenciasBarriales() {
  return (
    <section aria-labelledby="emergencias-titulo" className="py-14 text-left">
      <div className="flex flex-col gap-1">
        <h2
          id="emergencias-titulo"
          className="font-display text-[32px] font-bold leading-[1.2] text-ink"
        >
          Teléfonos Esenciales y Emergencias
        </h2>
        <p className="text-[15px] leading-[1.2] text-muted">
          Líneas directas de atención en Juan Bautista Alberdi las 24 horas
        </p>
      </div>

      <ul className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-2">
        {EMERGENCIAS.map(({ id, nombre, subtitulo, numero }) => (
          <li
            key={id}
            className="flex flex-col gap-4 rounded-panel border border-hairline bg-white p-5 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex min-w-0 flex-1 items-center gap-3.5">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-chip bg-surface-soft text-ink-soft">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="flex min-w-0 flex-col gap-0.5">
                <h3 className="font-display text-lg font-semibold leading-[1.2] text-ink">
                  {nombre}
                </h3>
                <p className="text-xs font-medium leading-[1.2] text-muted">
                  {subtitulo}
                </p>
              </div>
            </div>

            <a
              href={`tel:${numero}`}
              aria-label={`Llamar a ${nombre} al ${numero}`}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-medium leading-[1.2] text-white transition-colors hover:bg-ink-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 motion-safe:active:scale-[0.98]"
            >
              <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Llamar al {numero}</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
