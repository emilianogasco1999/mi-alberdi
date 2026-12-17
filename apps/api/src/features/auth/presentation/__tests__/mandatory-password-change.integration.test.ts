import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { ROLES_USUARIO } from '@mi-alberdi/shared';
import { createApp } from '../../../../app.js';
import { auth } from '@core/infrastructure/auth/better-auth.config.js';
import { prisma } from '@core/infrastructure/database/prisma.service.js';
import { authMessages } from '../../domain/constants/auth.messages.js';

describe('Integración: Cambio de contraseña obligatorio en el primer ingreso (SUB-BE-10.4)', () => {
  const app = createApp();
  const runId = Date.now();
  const createdEmails: string[] = [];
  let adminCookies: string[] = [];

  const uniqueEmail = (prefix: string): string => {
    const email = `${prefix}-${runId}@alberdi-test.com`;
    createdEmails.push(email);
    return email;
  };

  before(async () => {
    const adminEmail = uniqueEmail('admin-10-4');
    const adminPassword = 'AdminTestPassword2026!';

    await auth.api.createUser({
      body: {
        name: 'Admin Test 10.4',
        email: adminEmail,
        password: adminPassword,
        role: ROLES_USUARIO.ADMIN as never,
        data: {
          emailVerified: true,
          debeCambiarContrasena: false,
        },
      },
    });

    const loginAdmin = await request(app).post('/api/auth/sign-in/email').send({
      email: adminEmail,
      password: adminPassword,
    });
    assert.equal(loginAdmin.status, 200);
    adminCookies = loginAdmin.headers['set-cookie'] as unknown as string[];
  });

  after(async () => {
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
  });

  it('1. Alta por admin marca debeCambiarContrasena=true, bloquea endpoints protegidos con 403 y desbloquea al cambiar contraseña', async () => {
    const email = uniqueEmail('comerciante-obligatorio');
    const initialPassword = 'TempPassword123!';
    const newPassword = 'OwnNewPassword456!';

    // 1. Admin crea usuario comerciante
    const createRes = await request(app)
      .post('/api/admin/usuarios')
      .set('Cookie', adminCookies)
      .send({
        nombre: 'Comerciante Primer Ingreso',
        email,
        password: initialPassword,
      });

    assert.equal(createRes.status, 201);
    assert.equal(createRes.body.data.debeCambiarContrasena, true);

    const dbUserBefore = await prisma.user.findUnique({ where: { email } });
    assert.ok(dbUserBefore);
    assert.equal(dbUserBefore.debeCambiarContrasena, true);

    // 2. Comerciante inicia sesión con la contraseña asignada por el admin
    const loginRes = await request(app)
      .post('/api/auth/sign-in/email')
      .send({ email, password: initialPassword });

    assert.equal(loginRes.status, 200);
    assert.equal(loginRes.body.user.debeCambiarContrasena, true);
    const userCookies = loginRes.headers['set-cookie'] as unknown as string[];

    // 3. GET /api/auth/get-session sigue permitido y expone debeCambiarContrasena=true
    const sessionRes = await request(app)
      .get('/api/auth/get-session')
      .set('Cookie', userCookies);

    assert.equal(sessionRes.status, 200);
    assert.equal(sessionRes.body.user.debeCambiarContrasena, true);

    // 4. Endpoints protegidos responden 403 con código centralizado
    const perfilBlockedRes = await request(app)
      .get('/api/usuarios/perfil')
      .set('Cookie', userCookies);

    assert.equal(perfilBlockedRes.status, 403);
    assert.equal(perfilBlockedRes.body.ok, false);
    assert.equal(
      perfilBlockedRes.body.error.code,
      authMessages.cambioContrasenaObligatorio.code,
    );
    assert.equal(
      perfilBlockedRes.body.error.message,
      authMessages.cambioContrasenaObligatorio.message,
    );

    const negociosBlockedRes = await request(app)
      .get('/api/negocios/mis-comercios')
      .set('Cookie', userCookies);

    assert.equal(negociosBlockedRes.status, 403);
    assert.equal(
      negociosBlockedRes.body.error.code,
      authMessages.cambioContrasenaObligatorio.code,
    );

    // 5. El usuario cambia su contraseña mediante /api/auth/change-password
    const changePasswordRes = await request(app)
      .post('/api/auth/change-password')
      .set('Origin', 'http://localhost:3000')
      .set('Cookie', userCookies)
      .send({
        currentPassword: initialPassword,
        newPassword,
        revokeOtherSessions: false,
      });

    assert.equal(changePasswordRes.status, 200);
    assert.equal(changePasswordRes.body.user.debeCambiarContrasena, false);

    const dbUserAfter = await prisma.user.findUnique({ where: { email } });
    assert.ok(dbUserAfter);
    assert.equal(dbUserAfter.debeCambiarContrasena, false);

    // 6. La sesión refleja debeCambiarContrasena=false
    const sessionAfterRes = await request(app)
      .get('/api/auth/get-session')
      .set('Cookie', userCookies);

    assert.equal(sessionAfterRes.status, 200);
    assert.equal(sessionAfterRes.body.user.debeCambiarContrasena, false);

    // 7. Los endpoints protegidos quedan desbloqueados
    const perfilUnblockedRes = await request(app)
      .get('/api/usuarios/perfil')
      .set('Cookie', userCookies);

    assert.equal(perfilUnblockedRes.status, 200);
    assert.equal(perfilUnblockedRes.body.ok, true);
  });

  it('2. Permite cerrar sesión (/api/auth/sign-out) incluso cuando debeCambiarContrasena=true', async () => {
    const email = uniqueEmail('logout-bloqueado');
    const initialPassword = 'TempPassword123!';

    const createRes = await request(app)
      .post('/api/admin/usuarios')
      .set('Cookie', adminCookies)
      .send({
        nombre: 'Comerciante Logout',
        email,
        password: initialPassword,
      });
    assert.equal(createRes.status, 201);

    const loginRes = await request(app)
      .post('/api/auth/sign-in/email')
      .send({ email, password: initialPassword });
    assert.equal(loginRes.status, 200);
    const userCookies = loginRes.headers['set-cookie'] as unknown as string[];

    const signOutRes = await request(app)
      .post('/api/auth/sign-out')
      .set('Origin', 'http://localhost:3000')
      .set('Cookie', userCookies);

    assert.equal(signOutRes.status, 200);
  });

  it('3. El registro público nunca deja debeCambiarContrasena en true (incluso si el cliente intenta enviarlo)', async () => {
    const email = uniqueEmail('registro-publico');

    const signUpRes = await request(app)
      .post('/api/auth/sign-up/email')
      .send({
        name: 'Vecino Público',
        email,
        password: 'VecinoPassword123!',
        debeCambiarContrasena: true,
      });

    assert.equal(signUpRes.status, 200);
    assert.equal(signUpRes.body.user.debeCambiarContrasena, false);

    const dbUser = await prisma.user.findUnique({ where: { email } });
    assert.ok(dbUser);
    assert.equal(dbUser.debeCambiarContrasena, false);
  });
});
