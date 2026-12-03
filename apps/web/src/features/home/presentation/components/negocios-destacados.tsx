import { BadgeCheck, PawPrint, Star, Store, Utensils, Wrench } from 'lucide-react';
import { getColorTextoRubro } from '@/features/buscador/domain/constants/rubro-acento';
import { NEGOCIOS_DESTACADOS } from '../../domain/constants/home-sections';

function RubroIcon({ slug }: { slug: string }) {
  if (slug === 'salud-y-bienestar') return <PawPrint className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />;
  if (slug === 'hogar-y-construccion') return <Wrench className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />;
  if (slug === 'gastronomia') return <Utensils className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />;
  return <Store className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />;
}

export function NegociosDestacados() {
  return (
    <section
      aria-labelledby="destacados-titulo"
      className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12"
    >
      <div className="mb-6 flex flex-col gap-1">
        <h2
          id="destacados-titulo"
          className="font-display text-2xl font-bold leading-[1.2] text-ink sm:text-[30px]"
        >
          Negocios Destacados
        </h2>
        <p className="text-sm text-muted">
          Comercios verificados con promociones activas esta semana
        </p>
      </div>

      {/* Horizontal snap-carousel on mobile; 2-col grid on tablet; 4-col grid on desktop */}
      <ul className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-5 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-4">
        {NEGOCIOS_DESTACADOS.map((item) => (
          <li
            key={item.id}
            className="flex w-[80%] max-w-[300px] shrink-0 snap-start flex-col overflow-hidden rounded-card border border-hairline bg-white sm:w-auto sm:max-w-none"
          >
            <div className="relative h-44 bg-hairline">
              <span className="absolute left-3 top-3 rounded-full bg-white px-3 py-1 text-[11px] font-semibold text-ink">
                Destacado
              </span>
              <span className="absolute bottom-3 left-3 rounded-full bg-primary px-3 py-1 text-[11px] font-semibold text-white">
                {item.cupon}
              </span>
            </div>

            <div className="flex flex-1 flex-col gap-2 p-4">
              <div className="flex items-start justify-between gap-2">
                <h3 className="flex min-w-0 items-center gap-1.5 font-display text-base font-semibold leading-tight text-ink">
                  <span className="truncate">{item.nombre}</span>
                  <BadgeCheck
                    className="h-4 w-4 shrink-0 text-primary"
                    aria-label="Verificado"
                  />
                </h3>
                <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-ink">
                  {item.rating}
                  <Star
                    className="h-3.5 w-3.5 fill-amber-400 text-amber-400"
                    aria-hidden="true"
                  />
                </span>
              </div>

              <p className="truncate text-xs font-medium text-muted">{item.direccion}</p>

              <div className="mt-auto flex items-center justify-between gap-2 border-t border-surface-soft pt-2.5">
                <span
                  className={`inline-flex min-w-0 items-center gap-1.5 truncate text-[11px] font-semibold ${getColorTextoRubro(item.rubroSlug)}`}
                >
                  <RubroIcon slug={item.rubroSlug} />
                  <span className="truncate">{item.rubroNombre}</span>
                </span>
                {item.abierto && (
                  <span className="shrink-0 text-[11px] font-semibold text-success">Abierto</span>
                )}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
