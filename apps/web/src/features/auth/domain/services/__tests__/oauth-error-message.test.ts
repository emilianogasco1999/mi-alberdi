import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { resolveOAuthErrorMessage } from '../oauth-error-message.js';

describe('resolveOAuthErrorMessage (SUB-FE-16.1)', () => {
  it('retorna null si no hay código de error', () => {
    assert.equal(resolveOAuthErrorMessage(undefined), null);
    assert.equal(resolveOAuthErrorMessage(null), null);
    assert.equal(resolveOAuthErrorMessage('   '), null);
  });

  it('mapea access_denied a mensaje de cancelación claro', () => {
    const msg = resolveOAuthErrorMessage('access_denied');
    assert.ok(msg?.includes('Cancelaste'));
  });

  it('mapea códigos de sesión expirada o inválida', () => {
    const msg = resolveOAuthErrorMessage('state_mismatch');
    assert.ok(msg?.includes('expiró'));
  });

  it('retorna mensaje genérico ante errores desconocidos', () => {
    const msg = resolveOAuthErrorMessage('unexpected_provider_error');
    assert.ok(msg?.includes('Google'));
  });
});
