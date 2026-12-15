import { ExternalLink, Facebook, Instagram, MapPin } from 'lucide-react';
import type { UbicacionPublicaDTO } from '@mi-alberdi/shared';
import { buildMapsEmbedUrl } from '../../domain/services/contacto';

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
  const embedUrl = buildMapsEmbedUrl(ubicacion);

  if (!embedUrl && !instagramUrl && !facebookUrl) return null;

  return (
    <section
      aria-labelledby="ubicacion-titulo"
      className="rounded-card border border-hairline bg-white p-5 sm:p-6"
    >
      <h2 id="ubicacion-titulo" className="font-display text-2xl font-semibold text-ink">
        Ubicación y Redes
      </h2>

      {ubicacion && embedUrl && (
        <div className="mt-4 space-y-2.5">
          <div className="overflow-hidden rounded-card border border-hairline bg-surface-soft">
            <iframe
              title={`Mapa de ubicación: ${ubicacion.direccionEscrita}`}
              src={embedUrl}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="h-52 w-full border-0"
            />
          </div>

          <div className="flex items-start justify-between gap-3 text-sm text-ink-soft">
            <div className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
              <div>
                <p>{ubicacion.direccionEscrita}</p>
                {!ubicacion.mostrarDireccionExacta && (
                  <p className="text-xs text-muted">Zona aproximada de atención</p>
                )}
                {ubicacion.mostrarDireccionExacta && ubicacion.referenciaVisual && (
                  <p className="text-xs text-muted">{ubicacion.referenciaVisual}</p>
                )}
              </div>
            </div>

            {mapsUrl && (
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Cómo llegar en Google Maps"
                className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                Cómo llegar
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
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
