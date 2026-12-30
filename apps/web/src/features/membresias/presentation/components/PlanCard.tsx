import { Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import {
  formatPrecioArs,
  PROMO_LANZAMIENTO,
  type PlanVisualConfig,
} from '../../domain/constants/planes.content';

interface PlanCardProps {
  plan: PlanVisualConfig;
  esPlanActual: boolean;
  isLoading: boolean;
  promoActiva?: boolean;
  ctaLabelOverride?: string;
  onSelect: () => void;
}

export function PlanCard({
  plan,
  esPlanActual,
  isLoading,
  promoActiva = false,
  ctaLabelOverride,
  onSelect,
}: PlanCardProps) {
  const isFeatured = Boolean(plan.destacado);
  const mostrarPrecioPromo =
    isFeatured && promoActiva && typeof plan.precioPromoPrimerMesArs === 'number';
  const precioMostrado = mostrarPrecioPromo
    ? plan.precioPromoPrimerMesArs!
    : plan.precioMensualArs;

  const buttonVariant = isFeatured ? 'cream' : plan.codigo === 'gratis' ? 'outline' : 'default';
  const buttonText = esPlanActual
    ? 'Ya estás suscripto'
    : isLoading
      ? 'Generando checkout...'
      : (ctaLabelOverride ?? plan.ctaLabel);

  return (
    <article
      id={`plan-${plan.codigo}`}
      className={cn(
        'relative flex h-full flex-col justify-between rounded-panel px-6 py-7 transition-shadow',
        isFeatured
          ? 'border-2 border-primary bg-primary text-white shadow-sm'
          : 'border border-hairline bg-white text-ink',
        isFeatured && promoActiva && 'ring-4 ring-cream ring-offset-2',
      )}
    >
      {plan.badge && (
        <span className="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-cream px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-primary">
          {plan.badge}
        </span>
      )}

      <div>
        <div className="space-y-1">
          <h2
            className={cn(
              'font-display text-xl font-bold tracking-tight',
              isFeatured ? 'text-white' : 'text-ink',
            )}
          >
            {plan.nombre}
          </h2>
          <p className={cn('text-sm leading-snug', isFeatured ? 'text-cream/90' : 'text-muted')}>
            {plan.descripcion}
          </p>
        </div>

        <div className="mt-5 flex flex-wrap items-baseline gap-x-2 gap-y-1">
          {mostrarPrecioPromo && (
            <span className="font-display text-xl font-medium text-cream/70 line-through">
              {formatPrecioArs(plan.precioMensualArs)}
            </span>
          )}
          <span
            className={cn(
              'font-display text-4xl font-bold leading-none',
              isFeatured ? 'text-white' : 'text-ink',
            )}
          >
            {formatPrecioArs(precioMostrado)}
          </span>
          <span className={cn('text-xs font-medium', isFeatured ? 'text-cream/85' : 'text-muted')}>
            {plan.precioSufijo}
          </span>
        </div>

        {mostrarPrecioPromo && (
          <p className="mt-2 inline-flex rounded-full bg-cream/15 px-2.5 py-0.5 text-xs font-medium text-cream">
            {PROMO_LANZAMIENTO.descuentoLabel} aplicado
          </p>
        )}

        <ul className="mt-6 space-y-2.5">
          {plan.features.map((feature) => (
            <li
              key={feature}
              className={cn(
                'flex items-start gap-2.5 text-sm leading-snug',
                isFeatured ? 'text-white/95' : 'text-ink-soft',
              )}
            >
              <Check
                className={cn(
                  'mt-0.5 h-4 w-4 shrink-0',
                  isFeatured ? 'text-cream' : 'text-muted',
                )}
                aria-hidden="true"
              />
              <span>{feature}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-8">
        <Button
          type="button"
          variant={buttonVariant}
          size="default"
          disabled={esPlanActual || isLoading}
          onClick={onSelect}
          className={cn(
            'w-full cursor-pointer',
            esPlanActual &&
              (isFeatured
                ? 'disabled:bg-cream/80 disabled:text-primary disabled:opacity-90'
                : 'disabled:border-hairline disabled:bg-surface-soft disabled:text-muted disabled:opacity-100'),
          )}
        >
          {buttonText}
        </Button>
      </div>
    </article>
  );
}
