import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  buildEmailSentRoute,
  buildVerificationCallbackUrl,
  getVerificationErrorMessage,
  resolveVerificationScreenState,
} from './email-verification-state';

describe('resolveVerificationScreenState', () => {
  it('prioriza estado error cuando llega ?error= desde Better Auth', () => {
    assert.equal(resolveVerificationScreenState({ error: 'INVALID_TOKEN', estado: 'enviado' }), 'error');
    assert.equal(resolveVerificationScreenState({ error: 'TOKEN_EXPIRED' }), 'error');
  });

  it('devuelve enviado cuando ?estado=enviado sin errores', () => {
    assert.equal(resolveVerificationScreenState({ estado: 'enviado' }), 'enviado');
  });

  it('devuelve verificado por defecto al volver del enlace sin error', () => {
    assert.equal(resolveVerificationScreenState({}), 'verificado');
    assert.equal(resolveVerificationScreenState({ estado: null, error: null }), 'verificado');
  });
});

describe('getVerificationErrorMessage', () => {
  it('devuelve mensajes específicos para códigos conocidos', () => {
    assert.match(getVerificationErrorMessage('TOKEN_EXPIRED'), /venció/i);
    assert.match(getVerificationErrorMessage('invalid_token'), /no es válido/i);
  });

  it('devuelve fallback claro ante códigos desconocidos', () => {
    assert.match(getVerificationErrorMessage('UNKNOWN_ERROR'), /venció o no es válido/i);
  });
});

describe('buildEmailSentRoute & buildVerificationCallbackUrl', () => {
  it('arma la ruta post-registro preservando returnUrl seguro', () => {
    assert.equal(
      buildEmailSentRoute('vecina@alberdi.com', '/dashboard/negocios/nuevo'),
      '/verificar-email?estado=enviado&email=vecina%40alberdi.com&returnUrl=%2Fdashboard%2Fnegocios%2Fnuevo',
    );
  });

  it('descarta returnUrl externo (open redirect)', () => {
    assert.equal(
      buildEmailSentRoute('vecina@alberdi.com', 'https://evil.com'),
      '/verificar-email?estado=enviado&email=vecina%40alberdi.com',
    );
    assert.equal(
      buildVerificationCallbackUrl('http://localhost:3000', '//evil.com'),
      'http://localhost:3000/verificar-email',
    );
  });

  it('arma callbackURL completo con returnUrl interno válido', () => {
    assert.equal(
      buildVerificationCallbackUrl('http://localhost:3000/', '/planes'),
      'http://localhost:3000/verificar-email?returnUrl=%2Fplanes',
    );
  });
});
