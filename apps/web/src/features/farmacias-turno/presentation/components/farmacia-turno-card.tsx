import type { FarmaciaTurnoItemDto } from '@mi-alberdi/shared';
import { BriefcaseMedical, MapPin, Phone } from 'lucide-react';

interface FarmaciaTurnoCardProps {
  farmacia: FarmaciaTurnoItemDto;
}

export function FarmaciaTurnoCard({ farmacia }: FarmaciaTurnoCardProps) {
  return (
    <article className="flex flex-col justify-between gap-4 rounded-panel border border-hairline bg-white p-5 transition-shadow hover:shadow-sm sm:p-6">
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-cream-light text-primary">
              <BriefcaseMedical className="h-5 w-5" aria-hidden="true" />
            </span>
            <h2 className="font-display text-lg font-bold leading-snug text-ink">
              {farmacia.nombre}
            </h2>
          </div>

          {farmacia.fuente === 'manual' ? (
            <span className="shrink-0 rounded-full border border-hairline bg-cream-light px-2.5 py-0.5 text-[11px] font-medium text-ink-soft">
              Actualizado
            </span>
          ) : null}
        </div>

        <div className="space-y-1.5 text-sm text-muted">
          <p className="flex items-start gap-2">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
            <span>{farmacia.domicilio || 'Dirección no informada'}</span>
          </p>
          <p className="flex items-center gap-2">
            <Phone className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
            <span>{farmacia.telefono || 'Teléfono no informado'}</span>
          </p>
        </div>
      </div>

      {farmacia.telefonoHref ? (
        <a
          href={farmacia.telefonoHref}
          className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-full bg-primary px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-primary-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 sm:w-auto sm:self-start"
        >
          <Phone className="h-4 w-4" aria-hidden="true" />
          Llamar ahora
        </a>
      ) : null}
    </article>
  );
}
