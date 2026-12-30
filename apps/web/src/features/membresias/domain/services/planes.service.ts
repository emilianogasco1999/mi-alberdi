import type { PreferenciaMpResponseDTO } from '@mi-alberdi/shared';
import {
  PAYMENT_STATUS_MESSAGES,
  type PaymentStatusFeedback,
} from '../constants/planes.content';

export function resolvePaymentStatusFeedback(
  statusParam: string | null,
): PaymentStatusFeedback | null {
  if (!statusParam) return null;
  return PAYMENT_STATUS_MESSAGES[statusParam] ?? null;
}

export function resolveCheckoutUrl(data: PreferenciaMpResponseDTO): string | null {
  if (data.initPoint?.startsWith('https://')) {
    return data.initPoint;
  }
  if (data.sandboxInitPoint?.startsWith('https://')) {
    return data.sandboxInitPoint;
  }
  return null;
}
