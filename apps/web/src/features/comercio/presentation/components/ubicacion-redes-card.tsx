import { Facebook, Instagram, MapPin } from 'lucide-react';
import type { UbicacionPublicaDTO } from '@mi-alberdi/shared';

interface UbicacionRedesCardProps {
  ubicacion: UbicacionPublicaDTO | undefined;
  mapsUrl: string | null;
  instagramUrl: string | null;
  facebookUrl: string | null;
}

const ENLACE_SOCIAL =
  'flex h-16 items-center justify-center gap-2 rounded-card border border-hairline bg-white text-sm font-medium text-ink transition-colors hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary';

export function UbicacionRedesCard({
  ubicacion,
  mapsUrl,
  instagramUrl,
  facebookUrl,
}: UbicacionRedesCardProps) {
  if (!ubicacion && !instagramUrl && !facebookUrl) return null;

  return (
    <section
      aria-labelledby="ubicacion-titulo"
      className="rounded-card border border-hairline bg-white p-5 sm:p-6"
    >
      <h2 id="ubicacion-titulo" className="font-display text-2xl font-semibold text-ink">
        Ubicación y Redes
      </h2>

      {ubicacion && mapsUrl && (
        <a
          href={mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Ver la ubicación en el mapa"
          className="mt-4 flex min-h-32 flex-col items-center justify-center gap-2 rounded-card bg-surface-soft p-4 text-center text-sm text-ink-soft transition-colors hover:bg-hairline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <MapPin className="h-5 w-5 text-primary" aria-hidden="true" />
          <span>{ubicacion.direccionEscrita}</span>
          {ubicacion.mostrarDireccionExacta && ubicacion.referenciaVisual && (
            <span className="text-xs text-muted">{ubicacion.referenciaVisual}</span>
          )}
        </a>
      )}

      {(instagramUrl || facebookUrl) && (
        <div
          className={`mt-4 grid gap-3 ${instagramUrl && facebookUrl ? 'grid-cols-2' : 'grid-cols-1'}`}
        >
          {instagramUrl && (
            <a href={instagramUrl} target="_blank" rel="noopener noreferrer" className={ENLACE_SOCIAL}>
              <Instagram className="h-4 w-4" aria-hidden="true" />
              Instagram
            </a>
          )}
          {facebookUrl && (
            <a href={facebookUrl} target="_blank" rel="noopener noreferrer" className={ENLACE_SOCIAL}>
              <Facebook className="h-4 w-4" aria-hidden="true" />
              Facebook
            </a>
          )}
        </div>
      )}
    </section>
  );
}
