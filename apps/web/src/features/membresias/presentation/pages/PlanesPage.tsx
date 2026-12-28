'use client';

import Link from 'next/link';
import { AlertCircle, ShieldCheck } from 'lucide-react';
import { Breadcrumb } from '@/components/ui/breadcrumb';
import { ROUTES } from '@/core/config/routes';
import { PLANES_CATALOGO_VISUAL } from '../../domain/constants/planes.content';
import { PlanCard } from '../components/PlanCard';
import { PlanesHero } from '../components/PlanesHero';
import { PromoLanzamientoBanner } from '../components/PromoLanzamientoBanner';
import { RoiBanner } from '../components/RoiBanner';
import { usePlanesPage } from '../hooks/usePlanesPage';

export function PlanesPage() {
  const {
    user,
    negocios,
    negocioActivo,
    planActualDelUsuario,
    loadingPlan,
    promoActiva,
    mensajeExito,
    mensajeError,
    sinNegocioError,
    setNegocioSeleccionadoId,
    handleAprovecharPromo,
    handleSeleccionarPlan,
  } = usePlanesPage();

  return (
    <main className="bg-white">
      <div className="mx-auto max-w-7xl space-y-10 px-4 py-10 sm:px-8 sm:py-14 lg:px-12">
        <Breadcrumb items={[{ label: 'Inicio', href: ROUTES.home }, { label: 'Planes y precios' }]} />

        <PlanesHero />

        <PromoLanzamientoBanner onAprovecharPromo={handleAprovecharPromo} />

        {(mensajeExito || mensajeError) && (
          <div className="space-y-3" role="status" aria-live="polite">
            {mensajeExito && (
              <div className="flex items-start gap-3 rounded-card border border-success/30 bg-emerald-50 p-4 text-emerald-900">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-success" aria-hidden="true" />
                <p className="text-sm font-medium">{mensajeExito}</p>
              </div>
            )}
            {mensajeError && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-rose-200 bg-rose-50 p-4 text-rose-900">
                <div className="flex items-start gap-3">
                  <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" aria-hidden="true" />
                  <p className="text-sm font-medium">{mensajeError}</p>
                </div>
                {sinNegocioError && (
                  <Link
                    href={ROUTES.negocioNuevo}
                    className="text-sm font-semibold text-primary underline underline-offset-4 hover:text-primary-dark"
                  >
                    Sumar mi negocio
                  </Link>
                )}
              </div>
            )}
          </div>
        )}

        {user && negocios.length > 1 && (
          <div className="flex flex-col items-start justify-between gap-2 rounded-card border border-hairline bg-surface-faint px-4 py-3 sm:flex-row sm:items-center">
            <label htmlFor="negocio-plan-select" className="text-sm font-medium text-ink-soft">
              Elegí el negocio para gestionar su plan:
            </label>
            <select
              id="negocio-plan-select"
              value={negocioActivo?.id ?? ''}
              onChange={(e) => setNegocioSeleccionadoId(e.target.value)}
              className="w-full rounded-input border border-outline bg-white px-3 py-2 text-sm text-ink focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 sm:w-auto sm:min-w-[260px]"
            >
              {negocios.map((n) => (
                <option key={n.id} value={n.id}>
                  {n.nombre}
                </option>
              ))}
            </select>
          </div>
        )}

        <section
          aria-label="Planes disponibles"
          className="grid grid-cols-1 items-stretch gap-8 pt-2 lg:grid-cols-3 lg:gap-6"
        >
          {PLANES_CATALOGO_VISUAL.map((plan) => {
            const esPlanActual =
              planActualDelUsuario !== null
                ? planActualDelUsuario === plan.codigo
                : false;

            const ctaLabelOverride =
              plan.codigo === 'gratis' && user && !negocioActivo
                ? 'Sumar mi negocio gratis'
                : undefined;

            return (
              <PlanCard
                key={plan.codigo}
                plan={plan}
                esPlanActual={esPlanActual}
                isLoading={loadingPlan === plan.codigo}
                promoActiva={promoActiva && plan.codigo === 'oro'}
                ctaLabelOverride={ctaLabelOverride}
                onSelect={() => handleSeleccionarPlan(plan.codigo)}
              />
            );
          })}
        </section>

        <RoiBanner />
      </div>
    </main>
  );
}
