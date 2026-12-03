import Link from 'next/link';
import { CTA_COMERCIANTES } from '../../domain/constants/institucional.content';

interface CtaComerciantesBannerProps {
  eyebrow?: string;
  titulo?: string;
  descripcion?: string;
  botonLabel?: string;
  botonHref?: string;
}

export function CtaComerciantesBanner({
  eyebrow = CTA_COMERCIANTES.eyebrow,
  titulo = CTA_COMERCIANTES.titulo,
  descripcion = CTA_COMERCIANTES.descripcion,
  botonLabel = CTA_COMERCIANTES.botonLabel,
  botonHref = CTA_COMERCIANTES.botonHref,
}: CtaComerciantesBannerProps) {
  return (
    <section aria-labelledby="cta-comerciantes-titulo" className="pb-2">
      <div className="mx-auto flex max-w-4xl flex-col items-start justify-between gap-6 rounded-panel bg-primary p-8 sm:p-12 md:flex-row md:items-center md:gap-8">
        <div className="flex max-w-2xl flex-col gap-2">
          <p className="text-sm font-semibold leading-[1.2] text-cream">{eyebrow}</p>
          <h2
            id="cta-comerciantes-titulo"
            className="font-display text-[30px] font-bold leading-[1.2] text-white"
          >
            {titulo}
          </h2>
          <p className="text-base leading-[1.35] text-cream">{descripcion}</p>
        </div>

        <Link
          href={botonHref}
          className="inline-flex shrink-0 items-center justify-center rounded-full bg-cream px-6 py-3 text-sm font-medium leading-[1.2] text-primary transition-colors hover:bg-cream-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cream focus-visible:ring-offset-2 focus-visible:ring-offset-primary"
        >
          {botonLabel}
        </Link>
      </div>
    </section>
  );
}
