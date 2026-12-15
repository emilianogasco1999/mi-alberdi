import { ExternalLink, MapPin, Pencil } from 'lucide-react';
import type { NegocioResponseDto } from '@mi-alberdi/shared';
import { ROUTES } from '@/core/config/routes';
import { Button } from '@/components/ui/button';
import { PendingLink } from '@/components/ui/pending-link';
import { ETIQUETA_TIPO_PERFIL } from '@/features/comercio/domain/constants/tipo-perfil';
import { getIniciales } from '@/features/comercio/domain/services/contacto';
import { ESTADO_NEGOCIO } from '../../domain/constants/negocio-form';

interface NegocioPropioCardProps {
  negocio: NegocioResponseDto;
}

/** Owner view of a business (`Card/NegocioEstandar` anatomy from DESIGN.md plus owner actions). */
export function NegocioPropioCard({ negocio }: NegocioPropioCardProps) {
  const estado = ESTADO_NEGOCIO[negocio.estado];

  return (
    <article className="flex h-full w-full flex-col overflow-hidden rounded-card border border-hairline bg-white">
      <div className="relative h-36 bg-hairline">
        {negocio.bannerUrl && (
          // eslint-disable-next-line @next/next/no-img-element -- remote storage URLs
          <img src={negocio.bannerUrl} alt="" loading="lazy" className="h-full w-full object-cover" />
        )}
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
            {negocio.nombreComercial}
          </h3>
          <p className="flex items-start gap-1 text-xs font-medium text-muted">
            <MapPin className="mt-px h-3 w-3 shrink-0" aria-hidden="true" />
            {negocio.direccion}
          </p>
        </div>

        <div className="mt-auto space-y-3">
          <div className="flex flex-wrap items-center gap-1.5 border-t border-surface-soft pt-2.5">
            <span
              className={`rounded-chip border bg-white px-2.5 py-1.5 text-[11px] font-semibold ${estado.clases}`}
            >
              {estado.label}
            </span>
            {negocio.rubroNombre && (
              <span className="min-w-0 truncate rounded-chip bg-surface-soft px-2.5 py-1.5 text-[11px] font-semibold text-ink-soft">
                {negocio.rubroNombre}
              </span>
            )}
          </div>

          {negocio.estado === 'pendiente' && (
            <p className="text-xs text-ink-soft">
              Tu negocio se publicará cuando un moderador lo apruebe.
            </p>
          )}
          {negocio.estado === 'rechazado' && (
            <div role="note" className="space-y-1 rounded-input bg-surface-faint px-3 py-2 text-xs">
              <p className="font-semibold text-ink">Motivo del rechazo</p>
              <p className="break-words text-ink-soft">
                {negocio.motivoRechazo || 'No se indicó un motivo.'}
              </p>
              <p className="text-muted">Si lo editás, vuelve a revisión.</p>
            </div>
          )}

          <div className="flex gap-2">
            <Button asChild size="sm" className="flex-1">
              <PendingLink
                href={ROUTES.negocioEditar(negocio.id)}
                icon={<Pencil className="h-3.5 w-3.5" aria-hidden="true" />}
              >
                Editar
              </PendingLink>
            </Button>
            {negocio.estado === 'activo' && (
              <Button asChild size="sm" variant="outline" className="flex-1">
                <PendingLink
                  href={ROUTES.comercioDetalle(negocio.slug)}
                  icon={<ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />}
                >
                  Ver ficha
                </PendingLink>
              </Button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
