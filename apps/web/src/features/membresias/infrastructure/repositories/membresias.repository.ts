import type { NegocioResponseDto, PreferenciaMpResponseDTO } from '@mi-alberdi/shared';
import { apiClient } from '@/core/api/api.client';

interface ApiEnvelope<T> {
  ok?: boolean;
  data?: T;
}

export interface CrearCheckoutParams {
  negocioId: string;
  planCodigo: 'plata' | 'oro';
  periodoMeses?: number;
}

export async function obtenerMisComercios(signal?: AbortSignal): Promise<NegocioResponseDto[]> {
  const { data } = await apiClient.get<ApiEnvelope<NegocioResponseDto[]>>(
    '/negocios/mis-comercios',
    { signal },
  );
  return data?.ok && Array.isArray(data.data) ? data.data : [];
}

export async function crearPreferenciaCheckout(
  params: CrearCheckoutParams,
): Promise<PreferenciaMpResponseDTO> {
  const { data } = await apiClient.post<{ data: PreferenciaMpResponseDTO }>(
    '/membresias/pagos/mercadopago/checkout',
    {
      negocioId: params.negocioId,
      planCodigo: params.planCodigo,
      periodoMeses: params.periodoMeses ?? 1,
    },
  );
  return data.data;
}
