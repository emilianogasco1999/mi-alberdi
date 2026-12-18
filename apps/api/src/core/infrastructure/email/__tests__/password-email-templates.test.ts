import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { buildPasswordResetEmail } from '../password-reset-email.template.js';
import { buildPasswordChangedEmail } from '../password-changed-email.template.js';

describe('Templates de Contraseña (SUB-BE-11.3)', () => {
  it('buildPasswordResetEmail usa el layout base, muestra soporte, botón CTA y vencimiento por defecto (1 hora)', () => {
    const url = 'http://localhost:3000/restablecer-contrasena?token=reset_123';
    const payload = buildPasswordResetEmail({
      to: 'usuario@mialberdi.com',
      nombre: 'Carlos',
      url,
    });

    assert.equal(payload.to, 'usuario@mialberdi.com');
    assert.match(payload.subject, /Restablecé tu contraseña/);
    assert.match(payload.html, /Mi Alberdi/);
    assert.match(payload.html, /Contraseña/);
    assert.match(payload.html, /Restablecé tu contraseña/);
    assert.match(payload.html, /Hola Carlos/);
    assert.match(payload.html, /Elegir nueva contraseña/);
    assert.match(payload.html, /vence en 1 hora/);
    assert.match(payload.html, /un solo uso/);
    assert.match(payload.html, /reset_123/);
    assert.match(payload.html, /soporte@mialberdi\.com/);
    assert.match(payload.html, /\+54 9 3865 00-0000/);
    assert.match(payload.text, /vence en 1 hora/);
    assert.match(payload.text, /soporte@mialberdi\.com/);
  });

  it('buildPasswordResetEmail formatea vencimientos personalizados y escapa HTML', () => {
    const inMinutes = buildPasswordResetEmail({
      to: 'usuario@mialberdi.com',
      nombre: '<script>alert(1)</script>',
      url: 'https://mialberdi.com.ar/reset?token=abc',
      expiresInMinutes: 30,
    });

    assert.match(inMinutes.html, /vence en 30 minutos/);
    assert.doesNotMatch(inMinutes.html, /<script>/);
    assert.match(inMinutes.html, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/);

    const inHours = buildPasswordResetEmail({
      to: 'usuario@mialberdi.com',
      url: 'https://mialberdi.com.ar/reset?token=def',
      expiresInMinutes: 120,
    });

    assert.match(inHours.html, /Hola vecino\/a/);
    assert.match(inHours.html, /vence en 2 horas/);
  });

  it('buildPasswordChangedEmail usa el layout base, incluye soporte y CTA Ir a Mi Perfil', () => {
    const payload = buildPasswordChangedEmail({
      to: 'usuario@mialberdi.com',
      nombre: 'Lucía',
      profileUrl: 'https://mialberdi.com.ar/perfil',
    });

    assert.equal(payload.to, 'usuario@mialberdi.com');
    assert.match(payload.subject, /Tu contraseña fue actualizada/);
    assert.match(payload.html, /Mi Alberdi/);
    assert.match(payload.html, /Contraseña/);
    assert.match(payload.html, /Tu contraseña fue actualizada/);
    assert.match(payload.html, /Hola Lucía/);
    assert.match(payload.html, /¿No reconocés este cambio\?/);
    assert.match(payload.html, /Ir a Mi Perfil/);
    assert.match(payload.html, /https:\/\/mialberdi\.com\.ar\/perfil/);
    assert.match(payload.html, /soporte@mialberdi\.com/);
    assert.match(payload.html, /\+54 9 3865 00-0000/);
    assert.match(payload.text, /soporte@mialberdi\.com/);
  });

  it('buildPasswordChangedEmail usa saludo genérico cuando no hay nombre y escapa HTML', () => {
    const payload = buildPasswordChangedEmail({
      to: 'anon@mialberdi.com',
      nombre: null,
    });

    assert.match(payload.html, /Hola vecino\/a/);

    const xssPayload = buildPasswordChangedEmail({
      to: 'xss@mialberdi.com',
      nombre: '<img src=x onerror=alert(1)>',
    });
    assert.doesNotMatch(xssPayload.html, /<img src=x/);
    assert.match(xssPayload.html, /&lt;img src=x onerror=alert\(1\)&gt;/);
  });

  it('buildPasswordResetEmail para cuentas creadas con Google informa que usa Google y ofrece fallback para crear clave', () => {
    const resetUrl = 'http://localhost:3000/restablecer-contrasena?token=google_reset_1';
    const payload = buildPasswordResetEmail({
      to: 'vecino.google@mialberdi.com',
      nombre: 'María',
      url: resetUrl,
      isGoogleOnly: true,
      loginUrl: 'http://localhost:3000/login',
    });

    assert.match(payload.subject, /Tu cuenta usa Google/);
    assert.match(payload.html, /no tiene una contraseña asignada/);
    assert.match(payload.html, /Ingresar con Google/);
    assert.match(payload.html, /http:\/\/localhost:3000\/login/);
    assert.match(payload.html, /google_reset_1/);
    assert.match(payload.text, /Continuar con Google/);
  });
});
