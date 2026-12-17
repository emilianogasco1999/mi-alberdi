import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import request from 'supertest';
import { createApp } from '../../../../app.js';
import { auth } from '@core/infrastructure/auth/better-auth.config.js';
import { prisma } from '@core/infrastructure/database/prisma.service.js';

const RUN_ID = Date.now();
const PASSWORD = 'PasswordSegura2026!';
const emailFor = (label: string) => `modneg-${label}-${RUN_ID}@test.mialberdi.local`;
const ROLES = ['comerciante', 'vecino', 'moderador', 'admin'] as const;

describe('Integración HU-12: moderación de negocios nuevos', () => {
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

  const cookie = (rol: string) => cookies.get(rol) ?? [];

  const crearNegocioPendiente = async () => {
    const res = await request(app)
      .post('/api/negocios')
      .set('Cookie', cookie('comerciante'))
      .send({
        nombre: `Moderacion ${RUN_ID} ${negociosCreados.length}`,
        tipo: 'COMERCIO',
        telefono: '+54 9 3865 112233',
        direccion: 'Av. Campero 450',
      });
    assert.equal(res.status, 201, JSON.stringify(res.body));
    negociosCreados.push(res.body.data.id);
    assert.equal(res.body.data.estado, 'pendiente');
    return res.body.data as { id: string; slug: string };
  };

  const resolver = (rol: string, id: string, body: Record<string, unknown>) =>
    request(app).patch(`/api/moderacion/negocios/${id}/resolver`).set('Cookie', cookie(rol)).send(body);

  before(async () => {
    for (const rol of ROLES) await crearUsuario(rol);
  });

  after(async () => {
    await prisma.negocio.deleteMany({ where: { id: { in: negociosCreados } } });
    await prisma.user.deleteMany({ where: { email: { in: ROLES.map(emailFor) } } });
  });

  it('sin sesión responde 401; comerciante y vecino reciben 403 al listar y resolver', async () => {
    const negocio = await crearNegocioPendiente();

    assert.equal((await request(app).get('/api/moderacion/negocios')).status, 401);
    assert.equal(
      (await request(app).patch(`/api/moderacion/negocios/${negocio.id}/resolver`).send({ decision: 'aprobar' })).status,
      401,
    );
    for (const rol of ['comerciante', 'vecino']) {
      const lista = await request(app).get('/api/moderacion/negocios').set('Cookie', cookie(rol));
      assert.equal(lista.status, 403, rol);
      assert.equal((await resolver(rol, negocio.id, { decision: 'aprobar' })).status, 403, rol);
    }
    const enDb = await prisma.negocio.findUnique({ where: { id: negocio.id } });
    assert.equal(enDb?.estado, 'pendiente');
  });

  it('moderador y admin listan los pendientes, más antiguos primero, sin exponer propietarioId', async () => {
    const a = await crearNegocioPendiente();
    const b = await crearNegocioPendiente();

    for (const rol of ['moderador', 'admin']) {
      const res = await request(app)
        .get('/api/moderacion/negocios')
        .query({ limite: 50 })
        .set('Cookie', cookie(rol));
      assert.equal(res.status, 200, JSON.stringify(res.body));
      const items = res.body.data.items as Array<Record<string, unknown>>;
      assert.ok(items.every((i) => i.estado === 'pendiente'));
      const ids = items.map((i) => i.id);
      assert.ok(ids.indexOf(a.id) >= 0 && ids.indexOf(a.id) < ids.indexOf(b.id));
      const item = items.find((i) => i.id === a.id) as Record<string, unknown>;
      assert.equal(item.propietarioEmail, emailFor('comerciante'));
      assert.equal('propietarioId' in item, false);
      assert.equal('passwordHash' in item, false);
      assert.ok(res.body.data.paginacion.total >= 2);
    }
  });

  it('el filtro acepta rechazado y un estado inválido responde 400', async () => {
    const negocio = await crearNegocioPendiente();
    await resolver('moderador', negocio.id, { decision: 'rechazar', motivo: 'Faltan datos' });

    const rechazados = await request(app)
      .get('/api/moderacion/negocios')
      .query({ estado: 'rechazado', limite: 50 })
      .set('Cookie', cookie('admin'));
    assert.equal(rechazados.status, 200);
    const item = (rechazados.body.data.items as Array<{ id: string; estado: string; motivoRechazo: string }>).find(
      (i) => i.id === negocio.id,
    );
    assert.equal(item?.estado, 'rechazado');
    assert.equal(item?.motivoRechazo, 'Faltan datos');

    const invalido = await request(app).get('/api/moderacion/negocios').query({ estado: 'activo' }).set('Cookie', cookie('admin'));
    assert.equal(invalido.status, 400);
  });

  it('el moderador aprueba: pasa a activo, se persiste la revisión y la ficha pública responde 200', async () => {
    const negocio = await crearNegocioPendiente();
    assert.equal((await request(app).get(`/api/negocios/publico/${negocio.slug}`)).status, 404);

    const res = await resolver('moderador', negocio.id, { decision: 'aprobar' });
    assert.equal(res.status, 200, JSON.stringify(res.body));
    assert.equal(res.body.data.estado, 'activo');
    assert.equal(res.body.data.motivoRechazo, null);
    assert.equal(res.body.data.revisadoPorId, userIds.get('moderador'));

    const enDb = await prisma.negocio.findUnique({ where: { id: negocio.id } });
    assert.equal(enDb?.estado, 'activo');
    assert.equal(enDb?.motivoRechazo, null);
    assert.equal(enDb?.revisadoPorId, userIds.get('moderador'));
    assert.ok(enDb?.revisadoEn);
    assert.equal((await request(app).get(`/api/negocios/publico/${negocio.slug}`)).status, 200);
  });

  it('el admin rechaza con motivo: queda rechazado, persiste y sigue sin ficha pública', async () => {
    const negocio = await crearNegocioPendiente();

    const res = await resolver('admin', negocio.id, { decision: 'rechazar', motivo: '  Fotos borrosas  ' });
    assert.equal(res.status, 200, JSON.stringify(res.body));
    assert.equal(res.body.data.estado, 'rechazado');
    assert.equal(res.body.data.motivoRechazo, 'Fotos borrosas');

    const enDb = await prisma.negocio.findUnique({ where: { id: negocio.id } });
    assert.equal(enDb?.estado, 'rechazado');
    assert.equal(enDb?.motivoRechazo, 'Fotos borrosas');
    assert.equal(enDb?.revisadoPorId, userIds.get('admin'));
    assert.ok(enDb?.revisadoEn);
    assert.equal((await request(app).get(`/api/negocios/publico/${negocio.slug}`)).status, 404);
  });

  it('rechazar sin motivo responde 400 y deja el negocio pendiente', async () => {
    const negocio = await crearNegocioPendiente();
    const res = await resolver('admin', negocio.id, { decision: 'rechazar' });
    assert.equal(res.status, 400);
    const enDb = await prisma.negocio.findUnique({ where: { id: negocio.id } });
    assert.equal(enDb?.estado, 'pendiente');
  });

  it('resolver dos veces responde 409 y no pisa la primera decisión', async () => {
    const negocio = await crearNegocioPendiente();
    assert.equal((await resolver('moderador', negocio.id, { decision: 'aprobar' })).status, 200);

    const segunda = await resolver('admin', negocio.id, { decision: 'rechazar', motivo: 'Tarde' });
    assert.equal(segunda.status, 409, JSON.stringify(segunda.body));
    const enDb = await prisma.negocio.findUnique({ where: { id: negocio.id } });
    assert.equal(enDb?.estado, 'activo');
  });

  it('dos revisores en simultáneo: solo uno gana, el otro recibe 409', async () => {
    const negocio = await crearNegocioPendiente();
    const [r1, r2] = await Promise.all([
      resolver('moderador', negocio.id, { decision: 'aprobar' }),
      resolver('admin', negocio.id, { decision: 'rechazar', motivo: 'Simultáneo' }),
    ]);
    assert.deepEqual([r1.status, r2.status].sort(), [200, 409]);
  });

  it('un negocio inexistente responde 404', async () => {
    const res = await resolver('admin', '00000000-0000-4000-8000-000000000000', { decision: 'aprobar' });
    assert.equal(res.status, 404);
  });

  it('un negocioId que no es UUID responde 404 (no 500)', async () => {
    const res = await resolver('admin', 'no-es-un-uuid', { decision: 'aprobar' });
    assert.equal(res.status, 404);
  });
});
