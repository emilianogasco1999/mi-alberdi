'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { isCancel } from 'axios';
import type { CodigoPlan, NegocioResponseDto } from '@mi-alberdi/shared';
import { parseApiError } from '@/core/api/api-error';
import { ROUTES } from '@/core/config/routes';
import { useAuthStore } from '@/core/store/auth.store';
import {
  resolveCheckoutUrl,
  resolvePaymentStatusFeedback,
} from '../../domain/services/planes.service';
import {
  crearPreferenciaCheckout,
  obtenerMisComercios,
} from '../../infrastructure/repositories/membresias.repository';

export function usePlanesPage() {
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
    const feedback = resolvePaymentStatusFeedback(statusParam);
    if (!feedback) return;

    if (feedback.tipo === 'exito') {
      setMensajeExito(feedback.mensaje);
      setMensajeError(null);
      return;
    }

    setMensajeError(feedback.mensaje);
    setMensajeExito(null);
  }, [statusParam]);

  useEffect(() => {
    if (!user) {
      setNegocios([]);
      setNegocioSeleccionadoId('');
      return;
    }

    const controller = new AbortController();

    obtenerMisComercios(controller.signal)
      .then((items) => {
        setNegocios(items);
        if (items.length > 0) {
          setNegocioSeleccionadoId((prev) =>
            items.some((n) => n.id === prev) ? prev : items[0].id,
          );
        }
      })
      .catch((err: unknown) => {
        if (isCancel(err)) return;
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
      const data = await crearPreferenciaCheckout({
        negocioId: negocioActivo.id,
        planCodigo,
      });

      const urlPago = resolveCheckoutUrl(data);
      if (urlPago) {
        window.location.assign(urlPago);
        return;
      }

      setMensajeError(
        'No se pudo obtener el enlace de pago de Mercado Pago. Intentá nuevamente en unos minutos.',
      );
    } catch (err: unknown) {
      const { message } = parseApiError(err);
      setMensajeError(message ?? 'Error al iniciar el checkout con Mercado Pago.');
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

  return {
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
  };
}
