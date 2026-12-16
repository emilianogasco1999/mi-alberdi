import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import request from 'supertest';
import { createApp } from '../../../../app.js';
import { auth } from '@core/infrastructure/auth/better-auth.config.js';
import { prisma } from '@core/infrastructure/database/prisma.service.js';
import { resetEmailService, setEmailService } from '@core/infrastructure/email/email.provider.js';
import type { SendEmailPayload } from '@core/domain/ports/email.service.port.js';

const extractTokenFromResetUrl = (url: string): string => {
  const parsed = new URL(url);
  const queryToken = parsed.searchParams.get('token');
  if (queryToken) return queryToken;
  const segments = parsed.pathname.split('/').filter(Boolean);
  return segments[segments.length - 1] ?? '';
};

const waitForEmail = async (
  inbox: SendEmailPayload[],
  predicate: (email: SendEmailPayload) => boolean,
  timeoutMs = 3000,
): Promise<SendEmailPayload> => {
  const startedAt = Date.now();
  while (Date.now() - startedAt < timeoutMs) {
    const found = inbox.find(predicate);
    if (found) return found;
    await new Promise((resolve) => setTimeout(resolve, 25));
  }
  throw new Error('Timeout esperando el envío del correo de restablecimiento');
};

describe('Integración SUB-BE-10.1: Flujo "Olvidé mi Contraseña"', () => {
  const app = createApp();
  const sufijo = Date.now().toString(36);
  const email = `reset-subbe10-${sufijo}@mialberdi.com.ar`;
  const passwordInicial = 'PasswordInicial123!';
  const passwordNueva = 'PasswordNueva456!';
  const sentEmails: SendEmailPayload[] = [];

  before(async () => {
    setEmailService({
      sendEmail: async (payload) => {
        sentEmails.push(payload);
      },
    });

    await auth.api.createUser({
      body: {
        name: 'Vecino Reset Test',
        email,
        password: passwordInicial,
      },
    });
    await prisma.user.update({
      where: { email },
      data: { role: 'vecino', emailVerified: true },
    });
  });

  after(async () => {
    resetEmailService();
    await prisma.verification.deleteMany({
      where: { identifier: { startsWith: 'reset-password:' } },
    });
    await prisma.user.deleteMany({ where: { email } });
  });

  it('1. devuelve respuesta neutra 200 exista o no el email y envía el template "Restablecé tu contraseña"', async () => {
    sentEmails.length = 0;

    const resInexistente = await request(app).post('/api/auth/request-password-reset').send({
      email: `no-existe-${sufijo}@mialberdi.com.ar`,
      redirectTo: 'http://localhost:3000/restablecer-contrasena',
    });

    const resExistente = await request(app).post('/api/auth/request-password-reset').send({
      email,
      redirectTo: 'http://localhost:3000/restablecer-contrasena',
    });

    assert.equal(resInexistente.status, 200);
    assert.equal(resExistente.status, 200);
    assert.deepEqual(resInexistente.body, resExistente.body);

    const mail = await waitForEmail(sentEmails, (item) => item.to === email);
    assert.equal(mail.subject, 'Restablecé tu contraseña — Mi Alberdi');
    assert.match(mail.html, /Restablecé tu contraseña/);
    assert.match(mail.text, /un solo uso/);
  });

  it('2. permite restablecer la contraseña con el token y el token es de un solo uso', async () => {
    const mail = sentEmails.find((item) => item.to === email);
    assert.ok(mail, 'Debe existir el correo enviado en el paso anterior');

    const urlMatch = mail.text.match(/https?:\/\/\S+/);
    assert.ok(urlMatch, 'El correo debe incluir la URL de restablecimiento');
    const token = extractTokenFromResetUrl(urlMatch[0]);
    assert.ok(token.length > 0, 'Debe extraer un token válido de la URL');

    // Primer uso: éxito
    const resReset = await request(app).post('/api/auth/reset-password').send({
      newPassword: passwordNueva,
      token,
    });
    assert.equal(resReset.status, 200, JSON.stringify(resReset.body));

    // Verificar que la contraseña vieja ya no sirve y la nueva sí
    const loginVieja = await request(app).post('/api/auth/sign-in/email').send({
      email,
      password: passwordInicial,
    });
    assert.equal(loginVieja.status, 401);

    const loginNueva = await request(app).post('/api/auth/sign-in/email').send({
      email,
      password: passwordNueva,
    });
    assert.equal(loginNueva.status, 200);

    // Segundo uso del mismo token: debe fallar (un solo uso)
    const resReuso = await request(app).post('/api/auth/reset-password').send({
      newPassword: 'OtraPassword789!',
      token,
    });
    assert.equal(resReuso.status, 400);
  });

  it('3. rechaza un token expirado', async () => {
    sentEmails.length = 0;

    const resReq = await request(app).post('/api/auth/request-password-reset').send({
      email,
      redirectTo: 'http://localhost:3000/restablecer-contrasena',
    });
    assert.equal(resReq.status, 200);

    const mail = await waitForEmail(sentEmails, (item) => item.to === email);
    const urlMatch = mail.text.match(/https?:\/\/\S+/);
    assert.ok(urlMatch);
    const token = extractTokenFromResetUrl(urlMatch[0]);

    // Expirar el token en base de datos
    await prisma.verification.updateMany({
      where: { identifier: `reset-password:${token}` },
      data: { expiresAt: new Date(Date.now() - 60_000) },
    });

    const resExpirado = await request(app).post('/api/auth/reset-password').send({
      newPassword: 'PasswordExpirada123!',
      token,
    });
    assert.equal(resExpirado.status, 400);
  });

  it('4. aplica rate limiting en /api/auth/request-password-reset tras superar el máximo de intentos', async () => {
    // Ya se realizaron 3 solicitudes previas en esta suite (límite = 5 en 15 min)
    let ultimoStatus = 200;
    let body429: Record<string, unknown> | null = null;

    for (let i = 0; i < 4; i += 1) {
      const res = await request(app).post('/api/auth/request-password-reset').send({
        email: `rate-limit-${i}-${sufijo}@mialberdi.com.ar`,
      });
      ultimoStatus = res.status;
      if (res.status === 429) {
        body429 = res.body as Record<string, unknown>;
        break;
      }
    }

    assert.equal(ultimoStatus, 429);
    assert.deepEqual(body429, {
      ok: false,
      error: {
        code: 'AUTH_RATE_LIMIT',
        message:
          'Demasiados intentos de recuperación de contraseña. Intentá nuevamente en unos minutos.',
      },
    });
  });
});
