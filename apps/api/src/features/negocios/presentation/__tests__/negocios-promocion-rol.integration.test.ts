import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import express from 'express';
import request from 'supertest';
import { createApp } from '../../../../app.js';
import { auth } from '@core/infrastructure/auth/better-auth.config.js';
import { prisma } from '@core/infrastructure/database/prisma.service.js';
import { errorHandler } from '@core/presentation/middlewares/errorHandler.middleware.js';
import { InMemoryNegociosRepository } from '../../infrastructure/repositories/in-memory-negocios.repository.js';
import { NegociosRepositoryImpl } from '../../infrastructure/repositories/negocios.repository.impl.js';
import { PrismaRolUsuarioService } from '../../infrastructure/services/prisma-rol-usuario.service.js';
import { InMemoryStorageService } from '../../../storage/infrastructure/services/in-memory-storage.service.js';
import type { IRolUsuarioService } from '../../domain/ports/rol-usuario.service.port.js';
import { NegociosRoutes } from '../routes/negocios.routes.js';

const RUN_ID = Date.now();
const PASSWORD = 'PasswordSegura2026!';
const emailFor = (label: string) => `promo-${label}-${RUN_ID}@test.mialberdi.local`;

describe('Integración: promoción de rol al crear el primer negocio (HU-08 / SUB-BE-08.2)', () => {
  const mainApp = createApp();
  const businessApp = express();
  businessApp.use(express.json());
  businessApp.use(
    '/api/negocios',
    NegociosRoutes(new InMemoryNegociosRepository(), new InMemoryStorageService()),
  );
  businessApp.use(errorHandler);

  const cookiesByRole = new Map<string, string[]>();

  const crearUsuario = async (rol: string): Promise<void> => {
    const email = emailFor(rol);
    await auth.api.createUser({ body: { name: `Usuario ${rol}`, email, password: PASSWORD } });
    await prisma.user.update({ where: { email }, data: { role: rol, emailVerified: true } });
    const login = await request(mainApp)
      .post('/api/auth/sign-in/email')
      .send({ email, password: PASSWORD });
    cookiesByRole.set(rol, (login.headers['set-cookie'] as unknown as string[]) ?? []);
  };

  const rolDe = async (rol: string): Promise<string | null | undefined> =>
    (await prisma.user.findUnique({ where: { email: emailFor(rol) } }))?.role;

  const crearNegocio = (rol: string, nombre: string) =>
    request(businessApp)
      .post('/api/negocios')
      .set('Cookie', cookiesByRole.get(rol) ?? [])
      .field('nombre', nombre)
      .field('tipo', 'COMERCIO')
      .field('telefono', '+54 9 3865 123456')
      .field('direccion', 'Av. Campero 450, Alberdi');

  before(async () => {
    for (const rol of ['vecino', 'comerciante', 'moderador', 'admin']) {
      await crearUsuario(rol);
    }
  });

  after(async () => {
    await prisma.negocio.deleteMany({
      where: { propietario: { email: { endsWith: `-${RUN_ID}@test.mialberdi.local` } } },
    });
    await prisma.user.deleteMany({
      where: { email: { endsWith: `-${RUN_ID}@test.mialberdi.local` } },
    });
  });

  it('1. un vecino pasa a comerciante al crear su primer negocio', async () => {
    assert.equal(await rolDe('vecino'), 'vecino');

    const res = await crearNegocio('vecino', 'Almacén del Barrio');

    assert.equal(res.status, 201);
    assert.equal(await rolDe('vecino'), 'comerciante');
  });

  it('2. un negocio inválido (400) no promueve al vecino', async () => {
    await prisma.user.update({ where: { email: emailFor('vecino') }, data: { role: 'vecino' } });

    const res = await request(businessApp)
      .post('/api/negocios')
      .set('Cookie', cookiesByRole.get('vecino') ?? [])
      .field('nombre', 'x')
      .field('tipo', 'COMERCIO');

    assert.equal(res.status, 400);
    assert.equal(await rolDe('vecino'), 'vecino');
  });

  it('3. comerciante, moderador y admin conservan su rol al crear un negocio', async () => {
    for (const rol of ['comerciante', 'moderador', 'admin']) {
      const res = await crearNegocio(rol, `Negocio de ${rol}`);
      assert.equal(res.status, 201, `${rol} debería poder crear`);
      assert.equal(await rolDe(rol), rol, `${rol} no debe cambiar de rol`);
    }
  });

  it('4. rollback transaccional: si falla la promoción no queda negocio huérfano y el reintento crea exactamente uno', async () => {
    await prisma.user.update({ where: { email: emailFor('vecino') }, data: { role: 'vecino' } });
    const vecino = await prisma.user.findUniqueOrThrow({ where: { email: emailFor('vecino') } });

    const realRoles = new PrismaRolUsuarioService();
    let intentos = 0;
    const failOnceRolService: IRolUsuarioService = {
      async promoverVecinoAComerciante(usuarioId: string, tx?: unknown) {
        intentos += 1;
        if (intentos === 1) {
          throw new Error('Error transitorio simulado al promover rol');
        }
        return realRoles.promoverVecinoAComerciante(usuarioId, tx);
      },
    };

    const txApp = express();
    txApp.use(express.json());
    txApp.use(
      '/api/negocios',
      NegociosRoutes(new NegociosRepositoryImpl(), new InMemoryStorageService(), failOnceRolService),
    );
    txApp.use(errorHandler);

    const nombreNegocio = `Almacén Transacción ${RUN_ID}`;
    const intento1 = await request(txApp)
      .post('/api/negocios')
      .set('Cookie', cookiesByRole.get('vecino') ?? [])
      .field('nombre', nombreNegocio)
      .field('tipo', 'COMERCIO')
      .field('telefono', '+54 9 3865 123456')
      .field('direccion', 'Av. Campero 450, Alberdi');

    assert.equal(intento1.status, 500);
    assert.equal(await prisma.negocio.count({ where: { propietarioId: vecino.id } }), 0);
    assert.equal(await rolDe('vecino'), 'vecino');

    const intento2 = await request(txApp)
      .post('/api/negocios')
      .set('Cookie', cookiesByRole.get('vecino') ?? [])
      .field('nombre', nombreNegocio)
      .field('tipo', 'COMERCIO')
      .field('telefono', '+54 9 3865 123456')
      .field('direccion', 'Av. Campero 450, Alberdi');

    assert.equal(intento2.status, 201);
    assert.equal(await prisma.negocio.count({ where: { propietarioId: vecino.id } }), 1);
    assert.equal(await rolDe('vecino'), 'comerciante');
  });
});
