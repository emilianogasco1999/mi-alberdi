import Link from 'next/link';
import { Briefcase, Store, Utensils } from 'lucide-react';
import type { ItemBusquedaNegocioDTO } from '@mi-alberdi/shared';
import { getColorTextoRubro } from '../../domain/constants/rubro-acento';

interface NegocioCardProps {
  negocio: ItemBusquedaNegocioDTO;
}

function RubroIcon({ slug }: { slug: string }) {
  if (slug === 'gastronomia') return <Utensils className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />;
  if (slug === 'profesionales-y-educacion') {
    return <Briefcase className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />;
  }
  return <Store className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />;
}

/**
 * `Card/NegocioEstandar` (DESIGN.md): outlined card, 144px media, Oswald name, muted address,
 * divider and a meta row (rubro on left, open status on right).
 */
export function NegocioCard({ negocio }: NegocioCardProps) {
  const direccion = negocio.sucursalPrincipal?.direccionEscrita;

  return (
    <article className="relative flex h-full w-full flex-col overflow-hidden rounded-card border border-hairline bg-white transition-colors focus-within:ring-2 focus-within:ring-primary hover:border-outline">
      <div className="relative h-36 bg-hairline">
        {negocio.bannerUrl && (
          // eslint-disable-next-line @next/next/no-img-element -- remote storage URLs
          <img
            src={negocio.bannerUrl}
            alt=""
            loading="lazy"
            className="h-full w-full object-cover"
          />
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="space-y-1">
          <h3 className="font-display text-base font-medium leading-tight text-ink">
            <Link
              href={`/comercio/${negocio.slug}`}
              className="after:absolute after:inset-0 focus-visible:outline-none"
            >
              {negocio.nombreComercial}
            </Link>
          </h3>
          {direccion && <p className="truncate text-xs font-medium text-muted">{direccion}</p>}
        </div>

        <div className="mt-auto flex items-center justify-between gap-2 border-t border-surface-soft pt-2.5">
          <span
            className={`inline-flex min-w-0 items-center gap-1.5 truncate text-[11px] font-semibold ${getColorTextoRubro(negocio.rubroSlug)}`}
          >
            <RubroIcon slug={negocio.rubroSlug} />
            <span className="truncate">{negocio.rubroNombre}</span>
          </span>
          {negocio.abiertoAhora && (
            <span className="shrink-0 text-[11px] font-semibold text-success">Abierto</span>
          )}
        </div>
      </div>
    </article>
  );
}
