import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { createApp } from '../../../../app.js';
import { prisma } from '@core/infrastructure/database/prisma.service.js';
import { InMemoryEmailService } from '@core/infrastructure/email/in-memory-email.service.js';
import {
  resetEmailService,
  setEmailService,
} from '@core/infrastructure/email/email.provider.js';
import { BetterAuthService } from '../../../usuarios/infrastructure/adapters/better-auth-auth.service.js';

const RUN_ID = Date.now();
const emailFor = (label: string) => `verify-${label}-${RUN_ID}@test.mialberdi.local`;
const PASSWORD = 'PasswordSegura2026!';

const extractVerificationUrl = (text: string): string => {
  const match = text.match(/https?:\/\/\S+verify-email\S+/);
  assert.ok(match, 'El correo debe incluir la URL de verificación');
  return match[0];
};

describe('Integración: Verificación de Email con Better Auth (SUB-BE-17.1)', () => {
  const app = createApp();
  const emailService = new InMemoryEmailService();
  const createdEmails: string[] = [];

  before(() => {
    setEmailService(emailService);
  });

  after(async () => {
    resetEmailService();
    const users = await prisma.user.findMany({
      where: { email: { in: createdEmails } },
      select: { id: true },
    });
    const userIds = users.map((u) => u.id);
    if (userIds.length > 0) {
      await prisma.session.deleteMany({ where: { userId: { in: userIds } } });
      await prisma.account.deleteMany({ where: { userId: { in: userIds } } });
      await prisma.user.deleteMany({ where: { id: { in: userIds } } });
    }
    await prisma.verification.deleteMany({
      where: { identifier: { in: createdEmails } },
    });
  });

  it('1. Registro público envía email, bloquea login sin verificar, verifica por link (un solo uso) y permite login', async () => {
    const email = emailFor('flow');
    createdEmails.push(email);
    emailService.clear();

    // 1. Registro público
    const signUpRes = await request(app)
      .post('/api/auth/sign-up/email')
      .send({ name: 'Vecino Verificado', email, password: PASSWORD });
    assert.equal(signUpRes.status, 200);
    assert.equal(signUpRes.body.user.emailVerified, false);

    // 2. Se envió el correo de verificación al usuario
    await new Promise((resolve) => setTimeout(resolve, 20));
    const userEmailsAfterSignUp = emailService.sentEmails.filter((m) => m.to === email);
    assert.equal(userEmailsAfterSignUp.length, 1);
    const verifyUrl = extractVerificationUrl(userEmailsAfterSignUp[0].text);
    const parsedUrl = new URL(verifyUrl);
    const token = parsedUrl.searchParams.get('token');
    assert.ok(token, 'La URL debe incluir el query param token');

    // 3. Login bloqueado mientras no esté verificado
    const blockedLogin = await request(app)
      .post('/api/auth/sign-in/email')
      .send({ email, password: PASSWORD });
    assert.equal(blockedLogin.status, 403);

    // 4. Verificación mediante link/token (autoSignInAfterVerification activo)
    const verifyRes = await request(app)
      .get('/api/auth/verify-email')
      .query({ token });
    assert.equal(verifyRes.status, 200);

    // Se envió el correo de bienvenida al completar la verificación
    await new Promise((resolve) => setTimeout(resolve, 50));
    const userEmailsAfterVerify = emailService.sentEmails.filter((m) => m.to === email);
    assert.equal(userEmailsAfterVerify.length, 2);
    assert.match(userEmailsAfterVerify[1].subject, /Bienvenido a Mi Alberdi/);

    // 5. Reusing the token grants nothing: Better Auth tokens are stateless JWTs, so an
    // already-verified account answers 200 with user null and opens no new session.
    const reuseRes = await request(app)
      .get('/api/auth/verify-email')
      .query({ token });
    assert.equal(reuseRes.body.user, null);
    assert.equal(reuseRes.headers['set-cookie'], undefined);

    // 6. Ahora sí puede iniciar sesión
    const loginRes = await request(app)
      .post('/api/auth/sign-in/email')
      .send({ email, password: PASSWORD });
    assert.equal(loginRes.status, 200);
  });

  it('2. Reenvío de email de verificación envía un nuevo enlace', async () => {
    const email = emailFor('resend');
    createdEmails.push(email);
    emailService.clear();

    const signUpRes = await request(app)
      .post('/api/auth/sign-up/email')
      .send({ name: 'Vecino Reenvío', email, password: PASSWORD });
    assert.equal(signUpRes.status, 200);
    assert.equal(emailService.sentEmails.length, 1);

    const resendRes = await request(app)
      .post('/api/auth/send-verification-email')
      .send({ email });
    assert.equal(resendRes.status, 200);
    assert.equal(emailService.sentEmails.length, 2);
  });

  it('3. Alta por admin/moderador (BetterAuthService) deja emailVerified: true y envía bienvenida sin verificación', async () => {
    const email = emailFor('admin-created');
    createdEmails.push(email);
    emailService.clear();

    const service = new BetterAuthService();
    await service.createMerchantUser({
      nombre: 'Comercio Verificado Admin',
      email,
      password: PASSWORD,
    });

    await new Promise((resolve) => setTimeout(resolve, 50));
    const userEmails = emailService.sentEmails.filter((m) => m.to === email);
    assert.equal(
      userEmails.length,
      1,
      'Debe enviar correo de bienvenida y no de verificación en alta administrativa',
    );
    assert.match(userEmails[0].subject, /Bienvenido a Mi Alberdi/);

    const userInDb = await prisma.user.findUnique({ where: { email } });
    assert.ok(userInDb);
    assert.equal(userInDb.emailVerified, true);

    const loginRes = await request(app)
      .post('/api/auth/sign-in/email')
      .send({ email, password: PASSWORD });
    assert.equal(loginRes.status, 200);
  });
});
