import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import request from 'supertest';
import { createApp } from '../../../../app.js';
import { auth } from '@core/infrastructure/auth/better-auth.config.js';
import { prisma } from '@core/infrastructure/database/prisma.service.js';
import { resetEmailService, setEmailService } from '@core/infrastructure/email/email.provider.js';
import type { SendEmailPayload } from '@core/domain/ports/email.service.port.js';

describe('Integración SUB-BE-10.2: POST /api/admin/usuarios/:id/reset-password', () => {
  const app = createApp();
  const sufijo = Date.now().toString(36);
  const passwordComun = 'PasswordTest123!';

  const emails = {
    admin: `admin-reset-${sufijo}@mialberdi.com.ar`,
    moderador: `mod-reset-${sufijo}@mialberdi.com.ar`,
    vecino: `vecino-reset-${sufijo}@mialberdi.com.ar`,
    target: `target-reset-${sufijo}@mialberdi.com.ar`,
  };

  let adminCookies: string[] = [];
  let moderadorCookies: string[] = [];
  let vecinoCookies: string[] = [];
  let targetCookies: string[] = [];
  let targetId = '';
  const sentEmails: SendEmailPayload[] = [];

  const crearYLoguear = async (email: string, role: string): Promise<{ id: string; cookies: string[] }> => {
    const created = await auth.api.createUser({
      body: { name: `User ${role}`, email, password: passwordComun },
    });
    await prisma.user.update({
      where: { id: created.user.id },
      data: { role, emailVerified: true },
    });

    const login = await request(app).post('/api/auth/sign-in/email').send({
      email,
      password: passwordComun,
    });
    assert.equal(login.status, 200);
    return {
      id: created.user.id,
      cookies: (login.headers['set-cookie'] as unknown as string[]) || [],
    };
  };

  before(async () => {
    setEmailService({
      sendEmail: async (payload) => {
        sentEmails.push(payload);
      },
    });

    adminCookies = (await crearYLoguear(emails.admin, 'admin')).cookies;
    moderadorCookies = (await crearYLoguear(emails.moderador, 'moderador')).cookies;
    vecinoCookies = (await crearYLoguear(emails.vecino, 'vecino')).cookies;
    const target = await crearYLoguear(emails.target, 'comerciante');
    targetId = target.id;
    targetCookies = target.cookies;
  });

  after(async () => {
    resetEmailService();
    await prisma.user.deleteMany({
      where: { email: { in: Object.values(emails) } },
    });
  });

  it('1. rechaza con 401 sin autenticación y con 403 a roles no autorizados (vecino)', async () => {
    const sinAuth = await request(app).post(`/api/admin/usuarios/${targetId}/reset-password`);
    assert.equal(sinAuth.status, 401);

    const comoVecino = await request(app)
      .post(`/api/admin/usuarios/${targetId}/reset-password`)
      .set('Cookie', vecinoCookies);
    assert.equal(comoVecino.status, 403);
  });

  it('2. devuelve 404 cuando el usuario no existe', async () => {
    const res = await request(app)
      .post('/api/admin/usuarios/usuario-inexistente-id/reset-password')
      .set('Cookie', adminCookies);

    assert.equal(res.status, 404);
  });

  it('3. admin genera contraseña temporal válida, marca debeCambiarContrasena, revoca sesiones y no envía email', async () => {
    sentEmails.length = 0;

    // Confirmar que el target tiene sesión activa antes del reset
    const sesionesAntes = await prisma.session.count({ where: { userId: targetId } });
    assert.ok(sesionesAntes >= 1);

    const res = await request(app)
      .post(`/api/admin/usuarios/${targetId}/reset-password`)
      .set('Cookie', adminCookies);

    assert.equal(res.status, 200, JSON.stringify(res.body));
    assert.equal(res.body.ok, true);
    assert.equal(res.body.data.usuarioId, targetId);
    assert.equal(res.body.data.debeCambiarContrasena, true);

    const tempPass = res.body.data.contrasenaTemporal as string;
    assert.ok(typeof tempPass === 'string' && tempPass.length >= 12);
    assert.match(tempPass, /[A-Z]/);
    assert.match(tempPass, /[a-z]/);
    assert.match(tempPass, /\d/);
    assert.match(tempPass, /[!@#$%&*]/);

    // No debe enviar ningún email
    assert.equal(sentEmails.length, 0);

    // Debe marcar debeCambiarContrasena = true en DB
    const userDb = await prisma.user.findUnique({
      where: { id: targetId },
      select: { debeCambiarContrasena: true },
    });
    assert.equal(userDb?.debeCambiarContrasena, true);

    // Debe haber revocado todas las sesiones activas
    const sesionesDespues = await prisma.session.count({ where: { userId: targetId } });
    assert.equal(sesionesDespues, 0);

    const sesionVieja = await request(app).get('/api/auth/get-session').set('Cookie', targetCookies);
    assert.equal(sesionVieja.body, null);

    // La contraseña anterior no sirve y la temporal sí
    const loginVieja = await request(app).post('/api/auth/sign-in/email').send({
      email: emails.target,
      password: passwordComun,
    });
    assert.equal(loginVieja.status, 401);

    const loginTemporal = await request(app).post('/api/auth/sign-in/email').send({
      email: emails.target,
      password: tempPass,
    });
    assert.equal(loginTemporal.status, 200);
  });

  it('4. moderador también puede generar una nueva contraseña temporal aleatoria distinta', async () => {
    const res1 = await request(app)
      .post(`/api/admin/usuarios/${targetId}/reset-password`)
      .set('Cookie', moderadorCookies);
    assert.equal(res1.status, 200, JSON.stringify(res1.body));

    const res2 = await request(app)
      .post(`/api/admin/usuarios/${targetId}/reset-password`)
      .set('Cookie', moderadorCookies);
    assert.equal(res2.status, 200);

    assert.notEqual(res1.body.data.contrasenaTemporal, res2.body.data.contrasenaTemporal);

    const loginNueva = await request(app).post('/api/auth/sign-in/email').send({
      email: emails.target,
      password: res2.body.data.contrasenaTemporal,
    });
    assert.equal(loginNueva.status, 200);
  });
});
