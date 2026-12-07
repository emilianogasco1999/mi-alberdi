import { Heart, MapPin, ShieldCheck, type LucideIcon } from 'lucide-react';
import {
  PILARES_INSTITUCIONALES,
  type PilarId,
  type PilarInstitucional,
} from '../../domain/constants/institucional.content';

const PILAR_ICONOS: Record<PilarId, LucideIcon> = {
  confianza: ShieldCheck,
  cercania: MapPin,
  barrio: Heart,
};

interface PilaresInstitucionalesProps {
  items?: readonly PilarInstitucional[];
}

export function PilaresInstitucionales({
  items = PILARES_INSTITUCIONALES,
}: PilaresInstitucionalesProps) {
  return (
    <section aria-label="Pilares de Mi Alberdi">
      <ul className="grid grid-cols-1 gap-8 md:grid-cols-3">
        {items.map(({ id, titulo, descripcion }) => {
          const Icono = PILAR_ICONOS[id];
          return (
            <li key={id} className="flex items-center gap-3.5">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-chip bg-surface-soft text-ink-soft">
                <Icono className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="flex min-w-0 flex-col gap-0.5">
                <h2 className="font-display text-lg font-semibold leading-[1.2] text-ink">
                  {titulo}
                </h2>
                <p className="text-xs font-medium leading-[1.3] text-muted">{descripcion}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
