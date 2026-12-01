import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { createApp } from '../../../../app.js';

// Archivo propio: el limitador vive en memoria del proceso y cada archivo corre en el suyo.
describe('Integración: Rate limiting del registro público (POST /api/auth/sign-up/email)', () => {
  const app = createApp();

  it('bloquea con 429 tras 10 intentos de registro, aunque sean inválidos', async () => {
    const invalidBody = { name: '', email: 'no-es-un-email', password: 'x' };

    for (let attempt = 1; attempt <= 10; attempt++) {
      const res = await request(app).post('/api/auth/sign-up/email').send(invalidBody);
      assert.notEqual(res.status, 429, `el intento ${attempt} no debería estar bloqueado`);
    }

    const blocked = await request(app).post('/api/auth/sign-up/email').send(invalidBody);
    assert.equal(blocked.status, 429);
    assert.equal(blocked.body.error.code, 'AUTH_RATE_LIMIT');
  });

  it('no limita otros endpoints de Better Auth como get-session', async () => {
    const res = await request(app).get('/api/auth/get-session');
    assert.equal(res.status, 200);
  });
});
