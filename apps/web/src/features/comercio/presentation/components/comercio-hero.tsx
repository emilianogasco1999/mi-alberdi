import { BadgeCheck, Tag } from 'lucide-react';
import type { NegocioPublicoDTO } from '@mi-alberdi/shared';
import { ETIQUETA_TIPO_PERFIL } from '../../domain/constants/tipo-perfil';
import { getIniciales } from '../../domain/services/contacto';

interface ComercioHeroProps {
  ficha: NegocioPublicoDTO;
  direccion: string | null;
}

export function ComercioHero({ ficha, direccion }: ComercioHeroProps) {
  const verificado = ficha.verificacion === 'aprobada';

  return (
    <header className="relative isolate flex min-h-[280px] items-end overflow-hidden bg-primary sm:min-h-[340px] lg:min-h-[410px]">
      {ficha.bannerUrl && (
        // eslint-disable-next-line @next/next/no-img-element -- remote storage URLs, hero image
        <img
          src={ficha.bannerUrl}
          alt=""
          className="absolute inset-0 -z-20 h-full w-full object-cover"
        />
      )}
      {/* Dark gradient keeps the white title legible over any banner (or none). */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/75 via-black/30 to-black/10" />

      <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 pb-6 pt-8 sm:flex-row sm:items-end sm:px-6 lg:pb-8">
        <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-white font-display text-3xl font-bold text-primary shadow-sm sm:h-24 sm:w-24 sm:text-4xl">
          {ficha.logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element -- remote storage URLs
            <img
              src={ficha.logoUrl}
              alt={`Logo de ${ficha.nombreComercial}`}
              className="h-full w-full object-cover"
            />
          ) : (
            <span aria-hidden="true">{getIniciales(ficha.nombreComercial)}</span>
          )}
        </div>

        <div className="min-w-0 space-y-2 text-white">
          <span className="inline-block rounded-chip bg-white/20 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide backdrop-blur-sm">
            {ETIQUETA_TIPO_PERFIL[ficha.tipoPerfil]}
          </span>

          <h1 className="flex flex-wrap items-center gap-2 font-display text-4xl font-semibold leading-tight sm:text-5xl lg:text-6xl">
            {ficha.nombreComercial}
            {verificado && (
              <BadgeCheck
                className="h-7 w-7 shrink-0 text-emerald-300"
                aria-label={ficha.badgeTexto ?? 'Negocio verificado'}
              />
            )}
          </h1>

          <p className="flex flex-wrap items-center gap-x-2 text-sm sm:text-base">
            <Tag className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{ficha.rubroPrincipal.nombre}</span>
            {direccion && (
              <>
                <span aria-hidden="true" className="hidden sm:inline">
                  ·
                </span>
                <span className="w-full sm:w-auto">{direccion}</span>
              </>
            )}
          </p>
        </div>
      </div>
    </header>
  );
}
