import Link from 'next/link';
import { Phone } from 'lucide-react';
import type { ItemBusquedaNegocioDTO } from '@mi-alberdi/shared';
import { ETIQUETA_TIPO_PERFIL } from '@/features/comercio/domain/constants/tipo-perfil';
import { buildTelUrl, getIniciales } from '@/features/comercio/domain/services/contacto';
import { getAcentoRubro } from '../../domain/constants/rubro-acento';

interface NegocioCardProps {
  negocio: ItemBusquedaNegocioDTO;
}

/**
 * `Card/NegocioEstandar` (DESIGN.md): outlined card, 144px media, Oswald name, muted address,
 * divider and a meta row. The whole card links to the public profile through a stretched link;
 * the call button sits above it so both actions stay independent.
 */
export function NegocioCard({ negocio }: NegocioCardProps) {
  const telefono = negocio.telefonoLinea ?? negocio.whatsappPrincipal;
  const direccion = negocio.sucursalPrincipal?.direccionEscrita;

  return (
    <article className="relative flex h-full w-full flex-col overflow-hidden rounded-card border border-hairline bg-white transition-colors focus-within:ring-2 focus-within:ring-primary hover:border-outline">
      <div className="relative h-36 bg-hairline">
        {negocio.bannerUrl && (
          // eslint-disable-next-line @next/next/no-img-element -- remote storage URLs
          <img src={negocio.bannerUrl} alt="" loading="lazy" className="h-full w-full object-cover" />
        )}
        {/* Type badge over the media, like `Badge/Destacado` in DESIGN.md. */}
        <span className="absolute left-3 top-3 rounded-chip bg-white px-2.5 py-1.5 text-[11px] font-semibold text-ink">
          {ETIQUETA_TIPO_PERFIL[negocio.tipoPerfil]}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-2.5 p-4 pt-0">
        <div className="relative z-10 -mt-6 flex h-12 w-12 items-center justify-center overflow-hidden rounded-lg border border-hairline bg-white font-display text-lg font-semibold text-primary">
          {negocio.logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element -- remote storage URLs
            <img
              src={negocio.logoUrl}
              alt={`Logo de ${negocio.nombreComercial}`}
              loading="lazy"
              className="h-full w-full object-cover"
            />
          ) : (
            <span aria-hidden="true">{getIniciales(negocio.nombreComercial)}</span>
          )}
        </div>

        <div className="space-y-1">
          <h3 className="font-display text-base font-medium leading-tight text-ink">
            <Link
              href={`/comercio/${negocio.slug}`}
              className="after:absolute after:inset-0 focus-visible:outline-none"
            >
              {negocio.nombreComercial}
            </Link>
          </h3>
          {direccion && <p className="text-xs font-medium text-muted">{direccion}</p>}
        </div>

        <div className="mt-auto space-y-2.5">
          <div className="flex items-center justify-between gap-2 border-t border-surface-soft pt-2.5">
            <span
              className={`min-w-0 truncate rounded-chip border bg-white px-2.5 py-1.5 text-[11px] font-semibold ${getAcentoRubro(negocio.rubroSlug)}`}
            >
              {negocio.rubroNombre}
            </span>
            {negocio.abiertoAhora && (
              <span className="shrink-0 text-[11px] font-semibold text-success">Abierto</span>
            )}
          </div>

          <a
            href={buildTelUrl(telefono)}
            aria-label={`Llamar a ${negocio.nombreComercial}`}
            className="relative z-10 inline-flex h-9 w-full items-center justify-center gap-2 rounded-chip border border-success bg-white text-sm font-medium text-success transition-colors hover:bg-surface-faint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-success"
          >
            <Phone className="h-4 w-4" aria-hidden="true" />
            Llamar
          </a>
        </div>
      </div>
    </article>
  );
}
