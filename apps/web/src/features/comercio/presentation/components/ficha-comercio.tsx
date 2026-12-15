import { Star } from 'lucide-react';
import type { NegocioPublicoDTO } from '@mi-alberdi/shared';
import {
  buildFacebookUrl,
  buildInstagramUrl,
  buildMapsUrl,
  buildTelUrl,
  buildTiktokUrl,
  buildWhatsappUrl,
} from '../../domain/services/contacto';
import { esUrlHttp, getDireccionCorta, getUbicacionPrincipal } from '../../domain/services/ubicacion';
import { AbiertoAhora } from './abierto-ahora';
import { ComercioAcciones } from './comercio-acciones';
import { ComercioHero } from './comercio-hero';
import { HorariosCard } from './horarios-card';
import { UbicacionRedesCard } from './ubicacion-redes-card';

interface FichaComercioProps {
  ficha: NegocioPublicoDTO;
}

export function FichaComercio({ ficha }: FichaComercioProps) {
  const principal = getUbicacionPrincipal(ficha.ubicaciones);
  const mapsUrl = principal ? buildMapsUrl(principal) : null;
  // Landline when the business has one; otherwise its (mandatory) WhatsApp number.
  const telefono = ficha.telefonoLinea ?? ficha.whatsappPrincipal;
  const ubicacionId = principal?.id ?? null;
  const descripcion = ficha.descripcion ?? ficha.eslogan;

  return (
    <article>
      <ComercioHero ficha={ficha} direccion={principal ? getDireccionCorta(principal) : null} />

      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col gap-4 py-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
            {ficha.horarios.length > 0 && (
              <AbiertoAhora horarios={ficha.horarios} ubicacionId={ubicacionId} />
            )}
            {ficha.totalOpiniones > 0 && (
              <span className="flex items-center gap-1 text-ink-soft">
                <span className="font-medium">{ficha.ratingPromedio.toFixed(1)}</span>
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
                <span className="text-muted">({ficha.totalOpiniones} reseñas)</span>
              </span>
            )}
          </div>

          <ComercioAcciones
            nombre={ficha.nombreComercial}
            whatsappUrl={buildWhatsappUrl(ficha.whatsappPrincipal, ficha.whatsappMensajeDefault)}
            telUrl={buildTelUrl(telefono)}
            mapsUrl={mapsUrl}
          />
        </div>

        <div className="grid gap-8 pb-16 pt-4 lg:grid-cols-[minmax(0,1fr)_400px]">
          <section aria-labelledby="sobre-titulo">
            <h2 id="sobre-titulo" className="font-display text-3xl font-semibold text-ink sm:text-4xl">
              Sobre el negocio
            </h2>
            <p className="mt-3 whitespace-pre-line text-base leading-relaxed text-muted">
              {descripcion ?? 'Este negocio todavía no cargó una descripción.'}
            </p>
          </section>

          <aside className="space-y-6">
            <HorariosCard horarios={ficha.horarios} ubicacionId={ubicacionId} />
            <UbicacionRedesCard
              ubicacion={principal}
              mapsUrl={mapsUrl}
              emailContacto={ficha.emailContacto}
              instagramUrl={buildInstagramUrl(ficha.instagramHandle)}
              facebookUrl={buildFacebookUrl(ficha.facebookUrl)}
              tiktokUrl={buildTiktokUrl(ficha.tiktokHandle)}
              sitioWebUrl={esUrlHttp(ficha.sitioWebUrl) ? ficha.sitioWebUrl : null}
            />
          </aside>
        </div>
      </div>
    </article>
  );
}
