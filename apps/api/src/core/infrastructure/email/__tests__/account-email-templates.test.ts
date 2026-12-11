import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { buildVerificationEmail } from '../verification-email.template.js';
import { buildWelcomeEmail } from '../welcome-email.template.js';
import { InMemoryEmailService } from '../in-memory-email.service.js';
import { resetEmailService, setEmailService } from '../email.provider.js';
import {
  dispatchWelcomeEmail,
  handleUserCreatedAlerts,
} from '../../auth/better-auth.config.js';

describe('Templates de Cuenta: Verificación y Bienvenida (SUB-BE-11.2)', () => {
  const emailService = new InMemoryEmailService();

  beforeEach(() => {
    emailService.clear();
    setEmailService(emailService);
  });

  afterEach(() => {
    resetEmailService();
  });

  it('buildVerificationEmail incluye botón CTA, vencimiento del enlace y fallback URL', () => {
    const url = 'http://localhost:4000/api/auth/verify-email?token=tok_123';
    const payload = buildVerificationEmail({
      to: 'vecino@mialberdi.com',
      nombre: 'Juan',
      url,
    });

    assert.equal(payload.to, 'vecino@mialberdi.com');
    assert.match(payload.subject, /Confirmá tu dirección de email/);
    assert.match(payload.html, /Confirmá tu dirección de email/);
    assert.match(payload.html, /Hola Juan/);
    assert.match(payload.html, /Verificar mi email/);
    assert.match(payload.html, /vence en 1 hora/);
    assert.match(payload.html, /un solo uso/);
    assert.match(payload.html, /tok_123/);
    assert.match(payload.text, /expira en 1 hora/);
    assert.match(payload.text, /tok_123/);
  });

  it('buildWelcomeEmail incluye título, próximos pasos (publicar negocio) y CTA Explorar Mi Alberdi', () => {
    const payload = buildWelcomeEmail({
      to: 'nuevo@mialberdi.com',
      nombre: 'María',
      exploreUrl: 'https://mialberdi.com.ar',
    });

    assert.equal(payload.to, 'nuevo@mialberdi.com');
    assert.match(payload.subject, /Bienvenido a Mi Alberdi/);
    assert.match(payload.html, /¡Bienvenido a Mi Alberdi!/);
    assert.match(payload.html, /Cuenta/);
    assert.match(payload.html, /Hola María/);
    assert.match(payload.html, /Tu cuenta ya está activa/);
    assert.match(payload.html, /Próximos pasos/);
    assert.match(payload.html, /publicar tu propio negocio/);
    assert.match(payload.html, /Explorar Mi Alberdi/);
    assert.match(payload.html, /https:\/\/mialberdi\.com\.ar/);
    assert.match(payload.text, /Próximos pasos/);
    assert.match(payload.text, /publicá tu propio negocio/);
    assert.match(payload.text, /https:\/\/mialberdi\.com\.ar/);
  });

  it('buildWelcomeEmail usa saludo genérico cuando no hay nombre y escapa HTML', () => {
    const payload = buildWelcomeEmail({
      to: 'anon@mialberdi.com',
      nombre: null,
    });

    assert.match(payload.html, /Hola vecino\/a/);

    const xssPayload = buildWelcomeEmail({
      to: 'xss@mialberdi.com',
      nombre: '<script>alert(1)</script>',
    });
    assert.doesNotMatch(xssPayload.html, /<script>/);
    assert.match(xssPayload.html, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
  });

  it('handleUserCreatedAlerts NO envía bienvenida si emailVerified es false (registro público pendiente)', async () => {
    await handleUserCreatedAlerts({
      email: 'pendiente@mialberdi.com',
      name: 'Vecino Pendiente',
      emailVerified: false,
    });

    await new Promise((resolve) => setTimeout(resolve, 10));
    const userMails = emailService.sentEmails.filter(
      (m) => m.to === 'pendiente@mialberdi.com',
    );
    assert.equal(userMails.length, 0);
  });

  it('handleUserCreatedAlerts envía bienvenida cuando emailVerified es true (Google OAuth o alta por admin)', async () => {
    await handleUserCreatedAlerts({
      email: 'google@mialberdi.com',
      name: 'Usuario Google',
      emailVerified: true,
    });

    await new Promise((resolve) => setTimeout(resolve, 10));
    const userMails = emailService.sentEmails.filter(
      (m) => m.to === 'google@mialberdi.com',
    );
    assert.equal(userMails.length, 1);
    assert.match(userMails[0].subject, /Bienvenido a Mi Alberdi/);
  });

  it('dispatchWelcomeEmail envía bienvenida al completar verificación de email (registro público)', async () => {
    dispatchWelcomeEmail({
      email: 'verificado@mialberdi.com',
      name: 'Vecino Verificado',
    });

    await new Promise((resolve) => setTimeout(resolve, 10));
    assert.equal(emailService.sentEmails.length, 1);
    assert.equal(emailService.sentEmails[0].to, 'verificado@mialberdi.com');
    assert.match(emailService.sentEmails[0].subject, /Bienvenido a Mi Alberdi/);
  });
});
