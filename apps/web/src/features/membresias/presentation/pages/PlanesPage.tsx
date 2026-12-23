'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { isAxiosError } from 'axios';
import { AlertCircle, ShieldCheck } from 'lucide-react';
import { Breadcrumb } from '@/components/ui/breadcrumb';
import { apiClient } from '@/core/api/api.client';
import { ROUTES } from '@/core/config/routes';
import { useAuthStore } from '@/core/store/auth.store';
import type {
  CodigoPlan,
  NegocioResponseDto,
  PreferenciaMpResponseDTO,
} from '@mi-alberdi/shared';
import { PLANES_CATALOGO_VISUAL } from '../../domain/constants/planes.content';
import { PlanCard } from '../components/PlanCard';
import { PlanesHero } from '../components/PlanesHero';
import { PromoLanzamientoBanner } from '../components/PromoLanzamientoBanner';
import { RoiBanner } from '../components/RoiBanner';

interface ApiErrorPayload {
  error?: { message?: string };
}

interface MisComerciosResponse {
  ok: boolean;
  data?: NegocioResponseDto[];
}

export function PlanesPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const statusParam = searchParams.get('status');

  const { user } = useAuthStore();
  const [negocios, setNegocios] = useState<NegocioResponseDto[]>([]);
  const [negocioSeleccionadoId, setNegocioSeleccionadoId] = useState<string>('');
  const [loadingPlan, setLoadingPlan] = useState<CodigoPlan | null>(null);
  const [promoActiva, setPromoActiva] = useState(false);
  const [mensajeExito, setMensajeExito] = useState<string | null>(null);
  const [mensajeError, setMensajeError] = useState<string | null>(null);
  const [sinNegocioError, setSinNegocioError] = useState(false);

  useEffect(() => {
    if (statusParam === 'success') {
      setMensajeExito('¡Pago completado con éxito! Tu plan se encuentra activo.');
      setMensajeError(null);
    } else if (statusParam === 'failure') {
      setMensajeError('El pago fue cancelado o rechazado por Mercado Pago.');
      setMensajeExito(null);
    } else if (statusParam === 'pending') {
      setMensajeExito('Tu pago está pendiente de acreditación en Mercado Pago.');
      setMensajeError(null);
    }
  }, [statusParam]);

  useEffect(() => {
    if (!user) {
      setNegocios([]);
      setNegocioSeleccionadoId('');
      return;
    }

    const controller = new AbortController();

    fetch('/api/negocios/mis-comercios', {
      credentials: 'same-origin',
      signal: controller.signal,
    })
      .then((res) => (res.ok ? (res.json() as Promise<MisComerciosResponse>) : null))
      .then((payload) => {
        if (!payload?.ok || !Array.isArray(payload.data)) return;
        setNegocios(payload.data);
        if (payload.data.length > 0) {
          setNegocioSeleccionadoId((prev) =>
            payload.data!.some((n) => n.id === prev) ? prev : payload.data![0].id,
          );
        }
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setNegocios([]);
      });

    return () => {
      controller.abort();
    };
  }, [user]);

  const negocioActivo =
    negocios.find((n) => n.id === negocioSeleccionadoId) ?? negocios[0] ?? null;

  const planActualDelUsuario: CodigoPlan | null = user
    ? (negocioActivo?.planActual ?? null)
    : null;

  const handleAprovecharPromo = () => {
    setPromoActiva(true);
    const target = document.getElementById('plan-oro');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const handlePagarConMercadoPago = async (planCodigo: 'plata' | 'oro') => {
    setMensajeError(null);
    setMensajeExito(null);
    setSinNegocioError(false);

    if (!user) {
      router.push(`${ROUTES.login}?returnUrl=${encodeURIComponent(ROUTES.planes)}`);
      return;
    }

    if (!negocioActivo) {
      setSinNegocioError(true);
      setMensajeError('Necesitás registrar tu negocio antes de suscribirte a un plan pago.');
      return;
    }

    setLoadingPlan(planCodigo);

    try {
      const response = await apiClient.post<{ data: PreferenciaMpResponseDTO }>(
        '/membresias/pagos/mercadopago/checkout',
        {
          negocioId: negocioActivo.id,
          planCodigo,
          periodoMeses: 1,
        },
      );

      const data = response.data.data;
      const urlPago = data.initPoint?.startsWith('https://')
        ? data.initPoint
        : data.sandboxInitPoint?.startsWith('https://')
          ? data.sandboxInitPoint
          : '';

      if (urlPago) {
        window.location.assign(urlPago);
        return;
      }

      setMensajeError(
        'No se pudo obtener el enlace de pago de Mercado Pago. Intentá nuevamente en unos minutos.',
      );
    } catch (err: unknown) {
      const msg = isAxiosError<ApiErrorPayload>(err)
        ? err.response?.data?.error?.message
        : undefined;
      setMensajeError(msg ?? 'Error al iniciar el checkout con Mercado Pago.');
    } finally {
      setLoadingPlan(null);
    }
  };

  const handleSeleccionarPlan = (codigo: CodigoPlan) => {
    if (codigo === 'gratis') {
      if (!user) {
        router.push(ROUTES.registro);
        return;
      }
      if (!negocioActivo) {
        router.push(ROUTES.negocioNuevo);
      }
      return;
    }

    void handlePagarConMercadoPago(codigo);
  };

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
