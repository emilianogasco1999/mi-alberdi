import { describe, it, after } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { createApp } from '../../../../app.js';
import { prisma } from '@core/infrastructure/database/prisma.service.js';

const RUN_ID = Date.now();
const emailFor = (label: string) => `signup-${label}-${RUN_ID}@test.mialberdi.local`;
const PASSWORD = 'PasswordSegura2026!';

describe('Integración: Registro público con Better Auth (POST /api/auth/sign-up/email)', () => {
  const app = createApp();

  after(async () => {
    await prisma.user.deleteMany({
      where: { email: { endsWith: `-${RUN_ID}@test.mialberdi.local` } },
    });
  });

  it('1. crea al usuario con rol vecino', async () => {
    const email = emailFor('base');
    const res = await request(app)
      .post('/api/auth/sign-up/email')
      .send({ name: 'Vecina Prueba', email, password: PASSWORD });

    assert.equal(res.status, 200);
    assert.equal(res.body.user.email, email);
    assert.equal(res.body.user.role, 'vecino');
  });

  it('2. ignora o rechaza un role enviado por el cliente: nunca queda como admin', async () => {
    const email = emailFor('admin');
    await request(app)
      .post('/api/auth/sign-up/email')
      .send({ name: 'Intruso', email, password: PASSWORD, role: 'admin' });

    const stored = await prisma.user.findUnique({ where: { email } });
    assert.ok(stored === null || stored.role === 'vecino', `rol persistido: ${stored?.role}`);
  });

  it('3. ignora o rechaza role comerciante y moderador enviado por el cliente', async () => {
    for (const role of ['comerciante', 'moderador']) {
      const email = emailFor(role);
      await request(app)
        .post('/api/auth/sign-up/email')
        .send({ name: 'Intruso', email, password: PASSWORD, role });

      const stored = await prisma.user.findUnique({ where: { email } });
      assert.ok(stored === null || stored.role === 'vecino', `${role} -> ${stored?.role}`);
    }
  });

  it('4. un email ya registrado devuelve error sin crear un segundo usuario', async () => {
    const email = emailFor('dup');
    const first = await request(app)
      .post('/api/auth/sign-up/email')
      .send({ name: 'Primera', email, password: PASSWORD });
    assert.equal(first.status, 200);

    const second = await request(app)
      .post('/api/auth/sign-up/email')
      .send({ name: 'Segunda', email, password: PASSWORD });

    // With requireEmailVerification, Better Auth answers a duplicate with a generic success
    // to avoid email enumeration; the invariant is that no second user is created.
    assert.equal(second.status, 200);
    assert.equal(await prisma.user.count({ where: { email } }), 1);
  });
});
