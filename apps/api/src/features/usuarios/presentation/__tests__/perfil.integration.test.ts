import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import express, { type RequestHandler } from 'express';
import request from 'supertest';
import { ROLES_USUARIO, type RolUsuario } from '@mi-alberdi/shared';
import { errorHandler } from '@core/presentation/middlewares/errorHandler.middleware.js';
import { createApp } from '../../../../app.js';
import { usuariosMessages } from '../../domain/constants/usuarios.messages.js';
import { InMemoryPerfilRepository } from '../../infrastructure/repositories/in-memory-perfil.repository.js';
import { PerfilRoutes } from '../routes/perfil.routes.js';

const createFakeAuthMiddleware = (
  userId: string,
  rol: RolUsuario = ROLES_USUARIO.VECINO,
): RequestHandler => {
  return (req, _res, next) => {
    req.user = {
      id: userId,
      email: 'usuario@alberdi.com',
      role: rol,
      rol,
    };
    next();
  };
};

const createTestApp = (
  repo: InMemoryPerfilRepository,
  userId: string,
  rol: RolUsuario = ROLES_USUARIO.VECINO,
) => {
  const app = express();
  app.use(express.json());
  app.use(
    '/api/usuarios/perfil',
    PerfilRoutes(repo, createFakeAuthMiddleware(userId, rol)),
  );
  app.use(errorHandler);
  return app;
};

describe('Integración: /api/usuarios/perfil', () => {
  const repo = new InMemoryPerfilRepository();
  const mainApp = createApp();

  beforeEach(() => {
    repo.clear();
  });

  describe('Autenticación (401 Unauthorized)', () => {
    it('GET /api/usuarios/perfil retorna 401 si no hay sesión activa', async () => {
      const res = await request(mainApp).get('/api/usuarios/perfil');
      assert.strictEqual(res.status, 401);
      assert.strictEqual(res.body.ok, false);
    });

    it('PATCH /api/usuarios/perfil retorna 401 si no hay sesión activa', async () => {
      const res = await request(mainApp)
        .patch('/api/usuarios/perfil')
        .send({ nombre: 'Nuevo Nombre' });
      assert.strictEqual(res.status, 401);
      assert.strictEqual(res.body.ok, false);
    });
  });

  describe('GET /api/usuarios/perfil', () => {
    for (const rol of [
      ROLES_USUARIO.VECINO,
      ROLES_USUARIO.COMERCIANTE,
      ROLES_USUARIO.ADMIN,
    ]) {
      it(`retorna 200 con UsuarioPublicoDto seguro para rol "${rol}" omitiendo campos sensibles`, async () => {
        const userId = `11111111-1111-4111-8111-111111111111`;
        repo.seedUser({
          id: userId,
          name: 'María Gómez',
          email: 'maria@alberdi.com',
          telefono: '+54 3865 445566',
          role: rol,
          passwordHash: '$2b$10$secrethash',
          banReason: 'motivo interno',
          banExpires: new Date('2030-01-01T00:00:00Z'),
        });

        const app = createTestApp(repo, userId, rol);
        const res = await request(app).get('/api/usuarios/perfil');

        assert.strictEqual(res.status, 200);
        assert.strictEqual(res.body.ok, true);
        assert.strictEqual(
          res.body.message,
          usuariosMessages.perfilObtenido.message,
        );
        assert.strictEqual(res.body.data.id, userId);
        assert.strictEqual(res.body.data.nombre, 'María Gómez');
        assert.strictEqual(res.body.data.email, 'maria@alberdi.com');
        assert.strictEqual(res.body.data.telefono, '+54 3865 445566');
        assert.strictEqual(res.body.data.rol, rol);
        assert.strictEqual(res.body.data.estado, 'activo');
        assert.strictEqual('passwordHash' in res.body.data, false);
        assert.strictEqual('banReason' in res.body.data, false);
        assert.strictEqual('banExpires' in res.body.data, false);
      });
    }

    it('retorna 404 cuando el usuario autenticado no existe en el repositorio', async () => {
      const app = createTestApp(repo, '99999999-9999-4999-8999-999999999999');
      const res = await request(app).get('/api/usuarios/perfil');

      assert.strictEqual(res.status, 404);
      assert.strictEqual(res.body.ok, false);
      assert.strictEqual(
        res.body.error.message,
        usuariosMessages.usuarioNoEncontrado.message,
      );
    });
  });

  describe('PATCH /api/usuarios/perfil', () => {
    const userId = '22222222-2222-4222-8222-222222222222';

    beforeEach(() => {
      repo.seedUser({
        id: userId,
        name: 'Carlos Original',
        email: 'carlos@alberdi.com',
        telefono: '+54 3865 111111',
        role: ROLES_USUARIO.COMERCIANTE,
      });
    });

    it('actualiza nombre y telefono y retorna 200 con DTO actualizado', async () => {
      const app = createTestApp(repo, userId, ROLES_USUARIO.COMERCIANTE);
      const res = await request(app).patch('/api/usuarios/perfil').send({
        nombre: '  Carlos Actualizado  ',
        telefono: '  +54 3865 222333  ',
      });

      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.ok, true);
      assert.strictEqual(
        res.body.message,
        usuariosMessages.perfilActualizado.message,
      );
      assert.strictEqual(res.body.data.nombre, 'Carlos Actualizado');
      assert.strictEqual(res.body.data.telefono, '+54 3865 222333');
      assert.strictEqual(res.body.data.email, 'carlos@alberdi.com');
      assert.strictEqual(res.body.data.rol, ROLES_USUARIO.COMERCIANTE);
    });

    it('permite actualizar solo nombre sin modificar telefono', async () => {
      const app = createTestApp(repo, userId, ROLES_USUARIO.COMERCIANTE);
      const res = await request(app)
        .patch('/api/usuarios/perfil')
        .send({ nombre: 'Solo Nombre' });

      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.data.nombre, 'Solo Nombre');
      assert.strictEqual(res.body.data.telefono, '+54 3865 111111');
    });

    it('permite actualizar solo telefono sin modificar nombre', async () => {
      const app = createTestApp(repo, userId, ROLES_USUARIO.COMERCIANTE);
      const res = await request(app)
        .patch('/api/usuarios/perfil')
        .send({ telefono: '3865-998877' });

      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.data.nombre, 'Carlos Original');
      assert.strictEqual(res.body.data.telefono, '3865-998877');
    });

    it('permite limpiar telefono enviando null', async () => {
      const app = createTestApp(repo, userId, ROLES_USUARIO.COMERCIANTE);
      const res = await request(app)
        .patch('/api/usuarios/perfil')
        .send({ telefono: null });

      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.data.nombre, 'Carlos Original');
      assert.strictEqual(res.body.data.telefono, null);
    });

    for (const forbiddenPayload of [
      { nombre: 'Intento', role: 'admin' },
      { nombre: 'Intento', rol: 'admin' },
      { nombre: 'Intento', email: 'hacked@alberdi.com' },
      { nombre: 'Intento', banned: true },
      { nombre: 'Intento', puedeProbarPremium: false },
    ]) {
      it(`rechaza con 400 campos prohibidos (${Object.keys(forbiddenPayload).join(', ')}) y no muta rol ni email`, async () => {
        const app = createTestApp(repo, userId, ROLES_USUARIO.COMERCIANTE);
        const res = await request(app)
          .patch('/api/usuarios/perfil')
          .send(forbiddenPayload);

        assert.strictEqual(res.status, 400);
        assert.strictEqual(res.body.ok, false);

        const raw = repo.getRawUser(userId);
        assert.ok(raw);
        assert.strictEqual(raw.role, ROLES_USUARIO.COMERCIANTE);
        assert.strictEqual(raw.email, 'carlos@alberdi.com');
        assert.strictEqual(raw.name, 'Carlos Original');
      });
    }

    it('rechaza body vacío {} con 400', async () => {
      const app = createTestApp(repo, userId, ROLES_USUARIO.COMERCIANTE);
      const res = await request(app).patch('/api/usuarios/perfil').send({});

      assert.strictEqual(res.status, 400);
      assert.strictEqual(res.body.ok, false);
    });

    it('rechaza nombre demasiado corto (< 2 caracteres) con 400', async () => {
      const app = createTestApp(repo, userId, ROLES_USUARIO.COMERCIANTE);
      const res = await request(app)
        .patch('/api/usuarios/perfil')
        .send({ nombre: 'A' });

      assert.strictEqual(res.status, 400);
      assert.strictEqual(res.body.ok, false);
    });

    it('rechaza telefono con formato inválido con 400', async () => {
      const app = createTestApp(repo, userId, ROLES_USUARIO.COMERCIANTE);
      const res = await request(app)
        .patch('/api/usuarios/perfil')
        .send({ telefono: 'abc-invalido' });

      assert.strictEqual(res.status, 400);
      assert.strictEqual(res.body.ok, false);
    });

    it('retorna 404 cuando el usuario autenticado no existe en el repositorio', async () => {
      const app = createTestApp(repo, '99999999-9999-4999-8999-999999999999');
      const res = await request(app)
        .patch('/api/usuarios/perfil')
        .send({ nombre: 'Usuario Inexistente' });

      assert.strictEqual(res.status, 404);
      assert.strictEqual(res.body.ok, false);
      assert.strictEqual(
        res.body.error.message,
        usuariosMessages.usuarioNoEncontrado.message,
      );
    });
  });
});
