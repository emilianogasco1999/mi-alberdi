import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import request from 'supertest';
import { createApp } from '../../../../app.js';
import { auth } from '@core/infrastructure/auth/better-auth.config.js';
import { prisma } from '@core/infrastructure/database/prisma.service.js';

const RUN_ID = Date.now();
const PASSWORD = 'PasswordSegura2026!';
const emailFor = (label: string) => `revision-${label}-${RUN_ID}@test.mialberdi.local`;

describe('Integración HU-12: estado de revisión al crear y editar negocios', () => {
  const app = createApp();
  const cookies = new Map<string, string[]>();
  const userIds = new Map<string, string>();
  const negociosCreados: string[] = [];

  const crearUsuario = async (rol: string): Promise<void> => {
    const email = emailFor(rol);
    await auth.api.createUser({ body: { name: `Usuario ${rol}`, email, password: PASSWORD } });
    const user = await prisma.user.update({ where: { email }, data: { role: rol, emailVerified: true } });
    userIds.set(rol, user.id);
    const login = await request(app).post('/api/auth/sign-in/email').send({ email, password: PASSWORD });
    cookies.set(rol, (login.headers['set-cookie'] as unknown as string[]) ?? []);
  };

  const crearNegocio = async (rol: string, extra: Record<string, unknown> = {}) => {
    const res = await request(app)
      .post('/api/negocios')
      .set('Cookie', cookies.get(rol) ?? [])
      .send({
        nombre: `Revision ${rol} ${RUN_ID} ${negociosCreados.length}`,
        tipo: 'COMERCIO',
        telefono: '+54 9 3865 112233',
        direccion: 'Av. Campero 450',
        ...extra,
      });
    assert.equal(res.status, 201, JSON.stringify(res.body));
    negociosCreados.push(res.body.data.id);
    return res.body.data as { id: string; slug: string; estado: string };
  };

  before(async () => {
    await crearUsuario('comerciante');
    await crearUsuario('admin');
  });

  after(async () => {
    await prisma.negocio.deleteMany({ where: { id: { in: negociosCreados } } });
    await prisma.user.deleteMany({ where: { email: { in: [...cookies.keys()].map(emailFor) } } });
  });

  it('S1: el negocio de un comerciante nace pendiente y no tiene ficha pública', async () => {
    const negocio = await crearNegocio('comerciante');

    assert.equal(negocio.estado, 'pendiente');
    const enDb = await prisma.negocio.findUnique({ where: { id: negocio.id } });
    assert.equal(enDb?.estado, 'pendiente');

    const publico = await request(app).get(`/api/negocios/publico/${negocio.slug}`);
    assert.equal(publico.status, 404);
  });

  it('S1: el negocio que crea un admin para un comerciante nace activo', async () => {
    const negocio = await crearNegocio('admin', { propietarioId: userIds.get('comerciante') });

    assert.equal(negocio.estado, 'activo');
    const enDb = await prisma.negocio.findUnique({ where: { id: negocio.id } });
    assert.equal(enDb?.estado, 'activo');
    assert.equal(enDb?.propietarioId, userIds.get('comerciante'));
  });

  it('S7: el dueño no puede autoaprobarse enviando estado en PUT /api/negocios/:id', async () => {
    const negocio = await crearNegocio('comerciante');

    const res = await request(app)
      .put(`/api/negocios/${negocio.id}`)
      .set('Cookie', cookies.get('comerciante') ?? [])
      .send({ descripcion: 'Intento de autoaprobación', estado: 'activo' });

    assert.equal(res.status, 200, JSON.stringify(res.body));
    assert.equal(res.body.data.estado, 'pendiente');
    const enDb = await prisma.negocio.findUnique({ where: { id: negocio.id } });
    assert.equal(enDb?.estado, 'pendiente');
    assert.equal(enDb?.descripcion, 'Intento de autoaprobación');
  });

  it('S6: un negocio rechazado vuelve a pendiente cuando el dueño lo edita', async () => {
    const negocio = await crearNegocio('comerciante');
    await prisma.negocio.update({
      where: { id: negocio.id },
      data: { estado: 'rechazado', motivoRechazo: 'Faltan fotos del local' },
    });

    const res = await request(app)
      .put(`/api/negocios/${negocio.id}`)
      .set('Cookie', cookies.get('comerciante') ?? [])
      .send({ descripcion: 'Agregamos fotos' });

    assert.equal(res.status, 200, JSON.stringify(res.body));
    assert.equal(res.body.data.estado, 'pendiente');
    const enDb = await prisma.negocio.findUnique({ where: { id: negocio.id } });
    assert.equal(enDb?.estado, 'pendiente');
    assert.equal(enDb?.motivoRechazo, null);
  });

  it('S3: GET /api/negocios/mis-comercios devuelve estado y motivo de rechazo al dueño', async () => {
    const negocio = await crearNegocio('comerciante');
    await prisma.negocio.update({
      where: { id: negocio.id },
      data: { estado: 'rechazado', motivoRechazo: 'Datos de contacto inválidos' },
    });

    const res = await request(app)
      .get('/api/negocios/mis-comercios')
      .set('Cookie', cookies.get('comerciante') ?? []);

    assert.equal(res.status, 200);
    const mio = (res.body.data as Array<{ id: string; estado: string; motivoRechazo: string | null }>).find(
      (n) => n.id === negocio.id,
    );
    assert.equal(mio?.estado, 'rechazado');
    assert.equal(mio?.motivoRechazo, 'Datos de contacto inválidos');
  });
});
