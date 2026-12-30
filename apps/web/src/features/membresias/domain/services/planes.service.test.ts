import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { PreferenciaMpResponseDTO } from '@mi-alberdi/shared';
import { PAYMENT_STATUS_MESSAGES } from '../constants/planes.content';
import { resolveCheckoutUrl, resolvePaymentStatusFeedback } from './planes.service';

describe('resolvePaymentStatusFeedback', () => {
  it('devuelve el feedback mapeado para estados conocidos', () => {
    assert.deepEqual(resolvePaymentStatusFeedback('success'), PAYMENT_STATUS_MESSAGES.success);
    assert.deepEqual(resolvePaymentStatusFeedback('failure'), PAYMENT_STATUS_MESSAGES.failure);
    assert.deepEqual(resolvePaymentStatusFeedback('pending'), PAYMENT_STATUS_MESSAGES.pending);
  });

  it('devuelve null para estados nulos o desconocidos', () => {
    assert.equal(resolvePaymentStatusFeedback(null), null);
    assert.equal(resolvePaymentStatusFeedback('unknown'), null);
  });
});

describe('resolveCheckoutUrl', () => {
  it('prioriza initPoint cuando usa https', () => {
    const data = {
      initPoint: 'https://www.mercadopago.com.ar/checkout/v1/redirect?pref_id=1',
      sandboxInitPoint: 'https://sandbox.mercadopago.com.ar/checkout/v1/redirect?pref_id=1',
    } as PreferenciaMpResponseDTO;
    assert.equal(resolveCheckoutUrl(data), data.initPoint);
  });

  it('usa sandboxInitPoint como fallback si initPoint no es https', () => {
    const data = {
      initPoint: 'http://inseguro.test',
      sandboxInitPoint: 'https://sandbox.mercadopago.com.ar/checkout/v1/redirect?pref_id=2',
    } as PreferenciaMpResponseDTO;
    assert.equal(resolveCheckoutUrl(data), data.sandboxInitPoint);
  });

  it('devuelve null si ninguna url es https', () => {
    const data = {
      initPoint: 'http://inseguro.test',
      sandboxInitPoint: '',
    } as PreferenciaMpResponseDTO;
    assert.equal(resolveCheckoutUrl(data), null);
  });
});
