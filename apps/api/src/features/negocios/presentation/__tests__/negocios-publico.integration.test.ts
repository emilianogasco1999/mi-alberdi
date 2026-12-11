import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import request from 'supertest';
import { createApp } from '../../../../app.js';
import { auth } from '@core/infrastructure/auth/better-auth.config.js';
import { prisma } from '@core/infrastructure/database/prisma.service.js';

/** Collects every key at any depth, so the strict projection can be asserted on the whole payload. */
const collectKeys = (value: unknown, keys = new Set<string>()): Set<string> => {
  if (Array.isArray(value)) {
    value.forEach((item) => collectKeys(item, keys));
  } else if (value && typeof value === 'object') {
    for (const [key, child] of Object.entries(value)) {
      keys.add(key);
      collectKeys(child, keys);
    }
  }
  return keys;
};

describe('Integración SUB-BE-05.1: GET /api/negocios/publico/:identificador (ficha pública)', () => {
  const app = createApp();
  const sufijo = Date.now().toString(36);
  const email = `publico-hu05-${sufijo}@mialberdi.com.ar`;
  const password = 'Password123!';

  let cookies: string[] = [];
  let comercio: { id: string; slug: string };
  let oficio: { id: string; slug: string };

  const crearNegocio = async (body: Record<string, unknown>) => {
    const res = await request(app).post('/api/negocios').set('Cookie', cookies).send(body);
    assert.equal(res.status, 201, JSON.stringify(res.body));
    // HU-12: a comerciante's business starts pendiente; approve it so it has a public profile.
    await prisma.negocio.update({ where: { id: res.body.data.id }, data: { estado: 'activo' } });
    return { id: res.body.data.id as string, slug: res.body.data.slug as string };
  };

  before(async () => {
    await auth.api.createUser({ body: { name: 'Comerciante Publico HU05', email, password } });
    await prisma.user.update({ where: { email }, data: { role: 'comerciante', emailVerified: true } });

    const login = await request(app).post('/api/auth/sign-in/email').send({ email, password });
    cookies = (login.headers['set-cookie'] as unknown as string[]) || [];

    comercio = await crearNegocio({
      nombre: `Phapatus Calzados ${sufijo}`,
      tipo: 'COMERCIO',
      telefono: '+54 9 381 555-1234',
      direccion: 'Av. Campero 312',
      descripcion: 'Zapatería local con más de 10 años.',
      instagram: '@phapatus.calzados',
    });
    oficio = await crearNegocio({
      nombre: `Gasista Perez ${sufijo}`,
      tipo: 'OFICIO',
      telefono: '3815551234',
      direccion: 'Calle Falsa 123',
    });

    const horarios = await request(app)
      .put(`/api/negocios/${comercio.id}/horarios`)
      .set('Cookie', cookies)
      .send({
        horarios: [
          { diaSemana: 1, aperturaManana: '09:00', cierreManana: '13:00' },
          { diaSemana: 0, cerrado: true },
        ],
      });
    assert.equal(horarios.status, 200, JSON.stringify(horarios.body));
  });

  after(async () => {
    await prisma.negocio.deleteMany({ where: { id: { in: [comercio?.id, oficio?.id].filter(Boolean) } } });
    await prisma.user.deleteMany({ where: { email } });
  });

  it('1. responde 200 sin autenticación y busca por slug', async () => {
    const res = await request(app).get(`/api/negocios/publico/${comercio.slug}`);

    assert.equal(res.status, 200);
    assert.equal(res.body.ok, true);
    assert.equal(res.body.data.id, comercio.id);
    assert.equal(res.body.data.slug, comercio.slug);
  });

  it('2. busca también por ID (UUID) y devuelve el mismo negocio', async () => {
    const res = await request(app).get(`/api/negocios/publico/${comercio.id}`);

    assert.equal(res.status, 200);
    assert.equal(res.body.data.slug, comercio.slug);
  });

  it('3. responde 404 con mensaje amigable si el slug o el ID no existen', async () => {
    const porSlug = await request(app).get('/api/negocios/publico/no-existe-este-negocio');
    const porId = await request(app).get('/api/negocios/publico/3f2b8c1e-6a4d-4e5b-9c7a-1d2e3f4a5b6c');

    for (const res of [porSlug, porId]) {
      assert.equal(res.status, 404);
      assert.equal(res.body.ok, false);
      assert.equal(res.body.error.message, 'El perfil de negocio no fue encontrado');
    }
  });

  for (const estado of ['borrador', 'pendiente', 'rechazado', 'pausado', 'suspendido'] as const) {
    it(`4. responde 404 si el negocio está en estado "${estado}" (por slug y por ID)`, async () => {
      await prisma.negocio.update({ where: { id: comercio.id }, data: { estado } });
      try {
        const porSlug = await request(app).get(`/api/negocios/publico/${comercio.slug}`);
        const porId = await request(app).get(`/api/negocios/publico/${comercio.id}`);

        assert.equal(porSlug.status, 404);
        assert.equal(porId.status, 404);
      } finally {
        await prisma.negocio.update({ where: { id: comercio.id }, data: { estado: 'activo' } });
      }
    });
  }

  it('5. aplica una proyección estricta: sin datos internos ni privados del comerciante', async () => {
    const res = await request(app).get(`/api/negocios/publico/${comercio.slug}`);
    const keys = collectKeys(res.body.data);

    for (const prohibida of [
      'propietarioId',
      'usuarioId',
      'creadoEn',
      'actualizadoEn',
      'planActual',
      'verificacion',
      'entitlements',
      'activaPorPlan',
      'negocioId',
    ]) {
      assert.equal(keys.has(prohibida), false, `no debe exponer "${prohibida}"`);
    }
    assert.equal(typeof res.body.data.verificado, 'boolean');
    assert.ok(res.body.data.ubicaciones.length > 0);
    assert.ok(res.body.data.horarios.length > 0);
  });

  it('6. mantiene enmascarada la dirección de un oficio (privacidad)', async () => {
    const res = await request(app).get(`/api/negocios/publico/${oficio.slug}`);
    const [ubicacion] = res.body.data.ubicaciones;

    assert.equal(res.status, 200);
    assert.equal(ubicacion.mostrarDireccionExacta, false);
    assert.match(ubicacion.direccionEscrita, /^Zona /);
    assert.equal(ubicacion.latitud, null);
  });

  it('7. la ruta privada GET /api/negocios/:negocioId sigue exigiendo autenticación', async () => {
    const res = await request(app).get(`/api/negocios/${comercio.id}`);

    assert.equal(res.status, 401);
  });
});
