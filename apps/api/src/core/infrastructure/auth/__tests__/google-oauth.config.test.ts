import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { envs } from '@config/environment.js';
import { auth } from '../better-auth.config.js';

describe('Configuración de Google OAuth en Better Auth (SUB-BE-16.1)', () => {
  it('habilita accountLinking confiable para Google incluso si el usuario local aún no verificó email', () => {
    const accountLinking = auth.options.account?.accountLinking;
    assert.ok(accountLinking, 'Debe existir configuración de accountLinking');
    assert.equal(accountLinking.enabled, true);
    assert.equal(accountLinking.requireLocalEmailVerified, false);
    assert.ok(
      accountLinking.trustedProviders?.includes('google'),
      'Google debe figurar en trustedProviders para vincular cuentas existentes por email',
    );
  });

  it('configura socialProviders.google cuando existen GOOGLE_CLIENT_ID y GOOGLE_CLIENT_SECRET', () => {
    const hasCredentials = Boolean(envs.GOOGLE_CLIENT_ID && envs.GOOGLE_CLIENT_SECRET);
    const googleProvider = auth.options.socialProviders?.google;

    if (hasCredentials) {
      assert.ok(googleProvider, 'socialProviders.google debe estar configurado');
      assert.equal(googleProvider.clientId, envs.GOOGLE_CLIENT_ID);
      assert.equal(googleProvider.clientSecret, envs.GOOGLE_CLIENT_SECRET);
    } else {
      assert.equal(googleProvider, undefined);
    }
  });

  it('mantiene http://localhost:3000 en trustedOrigins y baseURL coherente con BETTER_AUTH_URL', () => {
    const trustedOrigins = auth.options.trustedOrigins;
    assert.ok(Array.isArray(trustedOrigins));
    assert.ok(trustedOrigins.includes('http://localhost:3000'));

    if (envs.BETTER_AUTH_URL) {
      assert.equal(auth.options.baseURL, envs.BETTER_AUTH_URL);
      assert.ok(trustedOrigins.includes(envs.BETTER_AUTH_URL));
    }
  });
});
