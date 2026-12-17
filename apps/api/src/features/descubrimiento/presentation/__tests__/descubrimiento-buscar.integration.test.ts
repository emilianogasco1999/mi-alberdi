import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import request from 'supertest';
import { createApp } from '../../../../app.js';
import { auth } from '@core/infrastructure/auth/better-auth.config.js';
import { prisma } from '@core/infrastructure/database/prisma.service.js';

interface ItemNegocio {
  id: string;
  nombreComercial: string;
  tipoPerfil: string;
  telefonoLinea?: string | null;
  sucursalPrincipal: { direccionEscrita: string } | null;
  [key: string]: unknown;
}

describe('Integración HU-04: GET /api/descubrimiento/buscar (búsqueda pública de negocios)', () => {
  const app = createApp();
  const sufijo = Date.now().toString(36);
  const email = `buscar-hu04-${sufijo}@mialberdi.com.ar`;
  const password = 'Password123!';
  // Unique token so assertions are not affected by other businesses in the database.
  const token = `zq${sufijo}`;

  let cookies: string[] = [];
  const creados: Record<'comercio' | 'oficio' | 'profesional' | 'emprendimiento', string> = {
    comercio: '',
    oficio: '',
    profesional: '',
    emprendimiento: '',
  };

  const buscar = (query: Record<string, string>) =>
    request(app).get('/api/descubrimiento/buscar').query({ tipo: 'negocios', ...query });

  const nombres = (res: request.Response): string[] =>
    (res.body.data.negocios as ItemNegocio[]).map((n) => n.nombreComercial);

  const crear = async (tipoPerfil: keyof typeof creados, extra: Record<string, unknown> = {}) => {
    const res = await request(app)
      .post('/api/negocios')
      .set('Cookie', cookies)
      .send({
        nombre: `${token} ${tipoPerfil}`,
        tipoPerfil,
        telefono: '+54 9 381 555-1234',
        direccion: 'Calle Falsa 123',
        ...extra,
      });
    assert.equal(res.status, 201, JSON.stringify(res.body));
    creados[tipoPerfil] = res.body.data.id as string;
    // HU-12: a comerciante's business starts pendiente; approve it so it is searchable.
    await prisma.negocio.update({ where: { id: creados[tipoPerfil] }, data: { estado: 'activo' } });
  };

  before(async () => {
    await auth.api.createUser({ body: { name: 'Comerciante Buscar HU04', email, password } });
    await prisma.user.update({ where: { email }, data: { role: 'comerciante', emailVerified: true } });
    const login = await request(app).post('/api/auth/sign-in/email').send({ email, password });
    cookies = (login.headers['set-cookie'] as unknown as string[]) || [];

    await crear('comercio', {
      descripcion: `Zapatería artesanal de cuero ${token}`,
      direccion: 'Av. Campero 312',
    });
    await crear('oficio');
    await crear('profesional');
    await crear('emprendimiento');
  });

  after(async () => {
    await prisma.negocio.deleteMany({ where: { id: { in: Object.values(creados).filter(Boolean) } } });
    await prisma.user.deleteMany({ where: { email } });
  });

  it('1. responde 200 sin autenticación con la paginación en la metadata', async () => {
    const res = await buscar({ q: token, limit: '2' });

    assert.equal(res.status, 200);
    assert.equal(res.body.ok, true);
    assert.equal(res.body.data.negocios.length, 2);
    assert.equal(res.body.data.paginacion.total, 4);
    assert.equal(res.body.data.paginacion.totalPages, 2);
    assert.equal(res.body.data.paginacion.limit, 2);
  });

  it('2. filtra por un tipo de perfil sin fallar (el filtro de los chips)', async () => {
    const res = await buscar({ q: token, tipoPerfil: 'oficio' });

    assert.equal(res.status, 200, JSON.stringify(res.body));
    assert.deepEqual(nombres(res), [`${token} oficio`]);
  });

  it('3. acepta varios tipos de perfil separados por coma', async () => {
    const comercios = await buscar({ q: token, tipoPerfil: 'comercio,emprendimiento' });
    const oficios = await buscar({ q: token, tipoPerfil: 'oficio,profesional' });

    assert.deepEqual(nombres(comercios).sort(), [`${token} comercio`, `${token} emprendimiento`]);
    assert.deepEqual(nombres(oficios).sort(), [`${token} oficio`, `${token} profesional`]);
  });

  it('4. rechaza con 400 los parámetros inválidos (tipo, página y límite)', async () => {
    const invalidos: Array<Record<string, string>> = [
      { tipoPerfil: 'inexistente' },
      { page: '0' },
      { limit: '999' },
    ];
    for (const query of invalidos) {
      const res = await buscar(query);

      assert.equal(res.status, 400, JSON.stringify(query));
      assert.equal(res.body.error.code, 'VALIDATION_ERROR');
    }
  });

  it('5. busca coincidencias parciales en el nombre sin distinguir mayúsculas', async () => {
    const res = await buscar({ q: token.slice(0, -2).toUpperCase() });

    assert.ok(nombres(res).includes(`${token} comercio`));
  });

  it('6. busca coincidencias parciales en la descripción', async () => {
    const res = await buscar({ q: 'zapat' });

    assert.ok(nombres(res).includes(`${token} comercio`), 'debe encontrar "Zapatería" por "zapat"');
  });

  it('7. ignora los acentos en ambos sentidos', async () => {
    const sinAcento = await buscar({ q: 'zapateria' });
    const conAcento = await buscar({ q: 'ZAPATERÍA' });

    assert.ok(nombres(sinAcento).includes(`${token} comercio`));
    assert.ok(nombres(conAcento).includes(`${token} comercio`));
  });

  it('8. trata los comodines de SQL como texto literal', async () => {
    const res = await buscar({ q: '%' });

    assert.equal(res.status, 200);
    assert.equal(nombres(res).includes(`${token} comercio`), false);
  });

  it('9. no encuentra negocios que no están activos', async () => {
    await prisma.negocio.update({ where: { id: creados.oficio }, data: { estado: 'pausado' } });
    try {
      const res = await buscar({ q: token, tipoPerfil: 'oficio' });
      assert.deepEqual(nombres(res), []);
    } finally {
      await prisma.negocio.update({ where: { id: creados.oficio }, data: { estado: 'activo' } });
    }
  });

  it('10. no expone el plan ni su prioridad en los resultados', async () => {
    const res = await buscar({ q: token });
    const [item] = res.body.data.negocios as ItemNegocio[];

    assert.ok(item);
    assert.equal('planActual' in item, false);
    assert.equal('prioridadPlan' in item, false);
  });

  it('11. incluye telefonoLinea para mostrar el teléfono en la tarjeta', async () => {
    const res = await buscar({ q: token, tipoPerfil: 'comercio' });
    const [item] = res.body.data.negocios as ItemNegocio[];

    assert.ok('telefonoLinea' in item);
  });

  it('12. enmascara la dirección de los negocios que no son comercios', async () => {
    const oficio = await buscar({ q: token, tipoPerfil: 'oficio' });
    const comercio = await buscar({ q: token, tipoPerfil: 'comercio' });

    const direccionOficio = (oficio.body.data.negocios as ItemNegocio[])[0].sucursalPrincipal;
    const direccionComercio = (comercio.body.data.negocios as ItemNegocio[])[0].sucursalPrincipal;

    assert.match(direccionOficio?.direccionEscrita ?? '', /^Zona /);
    assert.equal(direccionComercio?.direccionEscrita, 'Av. Campero 312');
  });

  it('13. busca por nombre del rubro aunque no esté en el nombre ni en la descripción (SUB-BE-14.1)', async () => {
    const oficioActual = await prisma.negocio.findUniqueOrThrow({
      where: { id: creados.oficio },
      select: { rubroPrincipalId: true },
    });
    const rubroNombre = `GasistaUnico${Math.random().toString(36).slice(2, 8)}`;
    const rubroTemp = await prisma.rubroGrupo.create({
      data: {
        slug: `gasista-${token}`,
        nombre: rubroNombre,
        icono: 'wrench',
      },
    });

    try {
      await prisma.negocio.update({
        where: { id: creados.oficio },
        data: { rubroPrincipalId: rubroTemp.id },
      });

      const res = await buscar({ q: rubroNombre });
      assert.equal(res.status, 200);
      assert.deepEqual(nombres(res), [`${token} oficio`]);
    } finally {
      await prisma.negocio.update({
        where: { id: creados.oficio },
        data: { rubroPrincipalId: oficioActual.rubroPrincipalId },
      });
      await prisma.rubroGrupo.delete({ where: { id: rubroTemp.id } });
    }
  });

  it('14. filtra por abiertoAhora en SQL antes de paginar, devolviendo total y páginas correctas (SUB-BE-14.1)', async () => {
    const alberdiDateStr = new Date().toLocaleDateString('en-CA', {
      timeZone: 'America/Argentina/Tucuman',
    });
    const diaActual = new Date(`${alberdiDateStr}T12:00:00Z`).getUTCDay();
    const aperturaManana = new Date('1970-01-01T00:00:00.000Z');
    const cierreManana = new Date('1970-01-01T23:59:00.000Z');

    try {
      await prisma.horarioNegocio.create({
        data: {
          negocioId: creados.comercio,
          diaSemana: diaActual,
          cerrado: false,
          horarioCorrido: true,
          aperturaManana,
          cierreManana,
        },
      });

      const unoAbierto = await buscar({ q: token, abiertoAhora: 'true', limit: '1', page: '1' });
      assert.equal(unoAbierto.status, 200);
      assert.equal(unoAbierto.body.data.negocios.length, 1);
      assert.equal(unoAbierto.body.data.negocios[0].id, creados.comercio);
      assert.equal(unoAbierto.body.data.negocios[0].abiertoAhora, true);
      assert.equal(unoAbierto.body.data.paginacion.total, 1);
      assert.equal(unoAbierto.body.data.paginacion.totalPages, 1);

      await prisma.horarioNegocio.create({
        data: {
          negocioId: creados.oficio,
          diaSemana: diaActual,
          cerrado: false,
          horarioCorrido: true,
          aperturaManana,
          cierreManana,
        },
      });

      const pagina2 = await buscar({ q: token, abiertoAhora: 'true', limit: '1', page: '2' });
      assert.equal(pagina2.status, 200);
      assert.equal(pagina2.body.data.negocios.length, 1);
      assert.equal(pagina2.body.data.negocios[0].abiertoAhora, true);
      assert.equal(pagina2.body.data.paginacion.total, 2);
      assert.equal(pagina2.body.data.paginacion.totalPages, 2);
    } finally {
      await prisma.horarioNegocio.deleteMany({
        where: { negocioId: { in: [creados.comercio, creados.oficio] } },
      });
    }
  });
});
