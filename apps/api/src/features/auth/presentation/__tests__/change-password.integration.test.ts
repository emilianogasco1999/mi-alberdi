import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import request from 'supertest';
import { createApp } from '../../../../app.js';
import { auth } from '@core/infrastructure/auth/better-auth.config.js';
import { prisma } from '@core/infrastructure/database/prisma.service.js';
import { resetEmailService, setEmailService } from '@core/infrastructure/email/email.provider.js';
import type { SendEmailPayload } from '@core/domain/ports/email.service.port.js';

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
  throw new Error('Timeout esperando el envío del correo de aviso de cambio de contraseña');
};

describe('Integración SUB-BE-10.3: POST /api/auth/change-password', () => {
  const app = createApp();
  const sufijo = Date.now().toString(36);
  const email = `change-pass-${sufijo}@mialberdi.com.ar`;
  const passwordInicial = 'PasswordInicial123!';
  const passwordNueva = 'PasswordNueva456!';
  const sentEmails: SendEmailPayload[] = [];

  let session1Cookies: string[] = [];
  let session2Cookies: string[] = [];

  before(async () => {
    setEmailService({
      sendEmail: async (payload) => {
        sentEmails.push(payload);
      },
    });

    await auth.api.createUser({
      body: {
        name: 'Vecino Cambio Pass',
        email,
        password: passwordInicial,
      },
    });
    await prisma.user.update({
      where: { email },
      data: { role: 'vecino', emailVerified: true, debeCambiarContrasena: true },
    });

    const login1 = await request(app).post('/api/auth/sign-in/email').send({
      email,
      password: passwordInicial,
    });
    assert.equal(login1.status, 200);
    session1Cookies = (login1.headers['set-cookie'] as unknown as string[]) || [];

    const login2 = await request(app).post('/api/auth/sign-in/email').send({
      email,
      password: passwordInicial,
    });
    assert.equal(login2.status, 200);
    session2Cookies = (login2.headers['set-cookie'] as unknown as string[]) || [];
  });

  after(async () => {
    resetEmailService();
    await prisma.user.deleteMany({ where: { email } });
  });

  it('1. rechaza sin autenticación (401) y si la contraseña actual es incorrecta (400) sin enviar email', async () => {
    sentEmails.length = 0;

    const sinAuth = await request(app).post('/api/auth/change-password').send({
      currentPassword: passwordInicial,
      newPassword: passwordNueva,
    });
    assert.equal(sinAuth.status, 401);

    const passIncorrecta = await request(app)
      .post('/api/auth/change-password')
      .set('Origin', 'http://localhost:3000')
      .set('Cookie', session1Cookies)
      .send({
        currentPassword: 'PasswordIncorrecta999!',
        newPassword: passwordNueva,
      });
    assert.equal(passIncorrecta.status, 400);
    assert.equal(sentEmails.length, 0);
  });

  it('2. cambia la contraseña, envía el email de aviso con soporte y revoca las demás sesiones', async () => {
    sentEmails.length = 0;

    const res = await request(app)
      .post('/api/auth/change-password')
      .set('Origin', 'http://localhost:3000')
      .set('Cookie', session1Cookies)
      .send({
        currentPassword: passwordInicial,
        newPassword: passwordNueva,
        revokeOtherSessions: true,
      });

    assert.equal(res.status, 200, JSON.stringify(res.body));

    // Verifica que se envió el email de aviso con contacto de soporte
    const mail = await waitForEmail(sentEmails, (item) => item.to === email);
    assert.equal(mail.subject, 'Tu contraseña fue actualizada — Mi Alberdi');
    assert.match(mail.html, /Tu contraseña fue actualizada/);
    assert.match(mail.text, /soporte@mialberdi\.com/);

    // La sesión 2 (otra sesión) debe haber sido revocada
    const checkSession2 = await request(app).get('/api/auth/get-session').set('Cookie', session2Cookies);
    assert.equal(checkSession2.body, null);

    // La sesión 1 actual (con su cookie renovada si Better Auth la rotó) sigue activa
    // y debeCambiarContrasena queda en false tras el cambio
    const updatedSession1Cookies =
      (res.headers['set-cookie'] as unknown as string[] | undefined) ?? session1Cookies;
    const checkSession1 = await request(app)
      .get('/api/auth/get-session')
      .set('Cookie', updatedSession1Cookies);
    assert.equal(checkSession1.body?.user?.email, email);
    assert.equal(checkSession1.body?.user?.debeCambiarContrasena, false);

    // La contraseña nueva permite iniciar sesión y la vieja no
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
  });
});
