import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import request from 'supertest';
import { createApp } from '../../../../app.js';
import { auth } from '@core/infrastructure/auth/better-auth.config.js';
import { prisma } from '@core/infrastructure/database/prisma.service.js';

describe('Integración HU-03: rubro del negocio al crear y editar', () => {
  const app = createApp();
  const sufijo = Date.now().toString(36);
  const email = `rubro-hu03-${sufijo}@mialberdi.com.ar`;
  const password = 'Password123!';
  const RUBRO_INEXISTENTE = '3f2b8c1e-6a4d-4e5b-9c7a-1d2e3f4a5b6c';

  let cookies: string[] = [];
  let rubros: Array<{ id: string; nombre: string }> = [];
  const creados: string[] = [];

  const crear = (extra: Record<string, unknown> = {}) =>
    request(app)
      .post('/api/negocios')
      .set('Cookie', cookies)
      .send({
        nombre: `Rubro ${sufijo} ${creados.length}`,
        tipo: 'COMERCIO',
        telefono: '+54 9 381 555-1234',
        direccion: 'Av. Campero 312',
        ...extra,
      });

  const misComercios = async () => {
    const res = await request(app).get('/api/negocios/mis-comercios').set('Cookie', cookies);
    return res.body.data as Array<{ id: string; rubroPrincipalId: string; rubroNombre: string }>;
  };

  before(async () => {
    await auth.api.createUser({ body: { name: 'Comerciante Rubro HU03', email, password } });
    await prisma.user.update({ where: { email }, data: { role: 'comerciante', emailVerified: true } });
    const login = await request(app).post('/api/auth/sign-in/email').send({ email, password });
    cookies = (login.headers['set-cookie'] as unknown as string[]) || [];

    rubros = await prisma.rubroGrupo.findMany({
      where: { activo: true },
      orderBy: { orden: 'asc' },
      select: { id: true, nombre: true },
      take: 2,
    });
    assert.equal(rubros.length, 2, 'se necesitan al menos 2 rubros activos en la base');
  });

  after(async () => {
    await prisma.negocio.deleteMany({ where: { id: { in: creados } } });
    await prisma.user.deleteMany({ where: { email } });
  });

  it('1. crea el negocio en el rubro elegido', async () => {
    const res = await crear({ rubroPrincipalId: rubros[1].id });

    assert.equal(res.status, 201, JSON.stringify(res.body));
    creados.push(res.body.data.id);

    const propio = (await misComercios()).find((n) => n.id === res.body.data.id);
    assert.equal(propio?.rubroPrincipalId, rubros[1].id);
    assert.equal(propio?.rubroNombre, rubros[1].nombre);
  });

  it('2. sin rubro usa el primero activo (compatibilidad hacia atrás)', async () => {
    const res = await crear();

    assert.equal(res.status, 201);
    creados.push(res.body.data.id);
    const propio = (await misComercios()).find((n) => n.id === res.body.data.id);
    assert.equal(propio?.rubroPrincipalId, rubros[0].id);
  });

  it('3. rechaza con 400 un rubro que no existe (en lugar de un error interno)', async () => {
    const res = await crear({ rubroPrincipalId: RUBRO_INEXISTENTE });

    assert.equal(res.status, 400, JSON.stringify(res.body));
    assert.match(res.body.error.message, /rubro/i);
  });

  it('4. rechaza con 400 un rubro con formato inválido', async () => {
    const res = await crear({ rubroPrincipalId: 'no-es-un-uuid' });

    assert.equal(res.status, 400);
  });

  it('5. permite cambiar el rubro al editar y rechaza uno inexistente', async () => {
    const alta = await crear({ rubroPrincipalId: rubros[0].id });
    creados.push(alta.body.data.id);
    const id = alta.body.data.id as string;

    const cambio = await request(app)
      .put(`/api/negocios/${id}`)
      .set('Cookie', cookies)
      .send({ rubroPrincipalId: rubros[1].id });
    assert.equal(cambio.status, 200, JSON.stringify(cambio.body));
    assert.equal((await misComercios()).find((n) => n.id === id)?.rubroPrincipalId, rubros[1].id);

    const invalido = await request(app)
      .put(`/api/negocios/${id}`)
      .set('Cookie', cookies)
      .send({ rubroPrincipalId: RUBRO_INEXISTENTE });
    assert.equal(invalido.status, 400, JSON.stringify(invalido.body));
    assert.equal((await misComercios()).find((n) => n.id === id)?.rubroPrincipalId, rubros[1].id);
  });
});
