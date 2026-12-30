import { PROMO_LANZAMIENTO } from '../../domain/constants/planes.content';

interface PromoLanzamientoBannerProps {
  onAprovecharPromo: () => void;
}

export function PromoLanzamientoBanner({ onAprovecharPromo }: PromoLanzamientoBannerProps) {
  return (
    <section
      aria-label="Promoción de lanzamiento"
      className="flex flex-col items-start justify-between gap-3 rounded-panel border border-hairline bg-cream-light px-5 py-4 sm:flex-row sm:items-center sm:gap-4 sm:py-5"
    >
      <p className="text-sm font-medium text-ink-soft">{PROMO_LANZAMIENTO.texto}</p>
      <button
        type="button"
        onClick={onAprovecharPromo}
        className="shrink-0 cursor-pointer text-sm font-medium text-primary underline-offset-4 transition-colors hover:text-primary-dark hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
      >
        {PROMO_LANZAMIENTO.cta}
      </button>
    </section>
  );
}
