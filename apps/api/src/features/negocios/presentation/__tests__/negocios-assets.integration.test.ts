import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import express from 'express';
import request from 'supertest';
import { createApp } from '../../../../app.js';
import { auth } from '@core/infrastructure/auth/better-auth.config.js';
import { prisma } from '@core/infrastructure/database/prisma.service.js';
import { errorHandler } from '@core/presentation/middlewares/errorHandler.middleware.js';
import { InMemoryStorageService } from '../../../storage/infrastructure/services/in-memory-storage.service.js';
import { InMemoryNegociosRepository } from '../../infrastructure/repositories/in-memory-negocios.repository.js';
import { NegociosRoutes } from '../routes/negocios.routes.js';
import { jpegBuffer, pngBuffer, webpBuffer } from './helpers/imagenes.js';

describe('Integración HU-03: persistencia de logo y banner de negocios', () => {
  const mainApp = createApp();
  const sufijo = Date.now().toString(36);
  const password = 'Password123!';
  const emails = {
    a: `assets-a-${sufijo}@mialberdi.com.ar`,
    b: `assets-b-${sufijo}@mialberdi.com.ar`,
  };
  const usuarios: Record<'a' | 'b', { id: string; cookies: string[] }> = {
    a: { id: '', cookies: [] },
    b: { id: '', cookies: [] },
  };

  before(async () => {
    for (const clave of ['a', 'b'] as const) {
      const email = emails[clave];
      const creado = await auth.api.createUser({ body: { name: `Assets ${clave}`, email, password } });
      await prisma.user.update({ where: { email }, data: { role: 'comerciante', emailVerified: true } });
      const login = await request(mainApp).post('/api/auth/sign-in/email').send({ email, password });
      usuarios[clave] = {
        id: creado.user.id,
        cookies: (login.headers['set-cookie'] as unknown as string[]) || [],
      };
    }
  });

  after(async () => {
    await prisma.user.deleteMany({ where: { email: { in: Object.values(emails) } } });
  });

  const crearApp = () => {
    const storage = new InMemoryStorageService();
    const repository = new InMemoryNegociosRepository();
    const app = express();
    app.use(express.json());
    app.use('/api/negocios', NegociosRoutes(repository, storage));
    app.use(errorHandler);
    return { app, storage };
  };

  const base = (peticion: request.Test) =>
    peticion
      .field('nombre', 'Ferretería San Martín')
      .field('tipo', 'COMERCIO')
      .field('telefono', '+54 9 3865 123456')
      .field('direccion', 'Av. Campero 450, Alberdi');

  it('1. guarda logo y banner en el storage y persiste sus URLs reales', async () => {
    const { app, storage } = crearApp();

    const res = await base(request(app).post('/api/negocios').set('Cookie', usuarios.a.cookies))
      .attach('logo', pngBuffer(), { filename: 'logo.png', contentType: 'image/png' })
      .attach('banner', webpBuffer(), { filename: 'banner.webp', contentType: 'image/webp' });

    assert.equal(res.status, 201, JSON.stringify(res.body));
    assert.equal(storage.uploads.length, 2);

    const logo = storage.uploads.find((u) => u.tipoDestino === 'logo');
    const banner = storage.uploads.find((u) => u.tipoDestino === 'banner');
    assert.ok(logo && banner);
    assert.equal(logo.scopeId, usuarios.a.id);
    assert.equal(logo.contentType, 'image/png');
    assert.equal(banner.contentType, 'image/webp');
    assert.equal(res.body.data.logoUrl, `https://storage.test/${logo.fileKey}`);
    assert.equal(res.body.data.bannerUrl, `https://storage.test/${banner.fileKey}`);
  });

  it('2. no sube nada si la petición no trae archivos', async () => {
    const { app, storage } = crearApp();

    const res = await base(request(app).post('/api/negocios').set('Cookie', usuarios.a.cookies));

    assert.equal(res.status, 201);
    assert.equal(storage.uploads.length, 0);
    assert.equal(res.body.data.logoUrl ?? null, null);
  });

  it('3. rechaza con 400 un archivo cuyo contenido no es una imagen aunque se llame .png', async () => {
    const { app, storage } = crearApp();

    const res = await base(request(app).post('/api/negocios').set('Cookie', usuarios.a.cookies)).attach(
      'logo',
      Buffer.from('<script>alert(1)</script>'),
      { filename: 'logo.png', contentType: 'image/png' },
    );

    assert.equal(res.status, 400);
    assert.equal(res.body.error.code, 'INVALID_FILE_TYPE');
    assert.equal(storage.uploads.length, 0);
  });

  it('4. rechaza con 400 si el contenido no coincide con el tipo declarado (JPEG declarado como PNG)', async () => {
    const { app, storage } = crearApp();

    const res = await base(request(app).post('/api/negocios').set('Cookie', usuarios.a.cookies)).attach(
      'logo',
      jpegBuffer(),
      { filename: 'logo.png', contentType: 'image/png' },
    );

    assert.equal(res.status, 400);
    assert.equal(res.body.error.code, 'INVALID_FILE_TYPE');
    assert.equal(storage.uploads.length, 0);
  });

  it('5. no sube archivos si el cuerpo es inválido (la validación va antes que la subida)', async () => {
    const { app, storage } = crearApp();

    const res = await request(app)
      .post('/api/negocios')
      .set('Cookie', usuarios.a.cookies)
      .field('tipo', 'COMERCIO')
      .attach('logo', pngBuffer(), { filename: 'logo.png', contentType: 'image/png' });

    assert.equal(res.status, 400);
    assert.equal(storage.uploads.length, 0);
  });

  it('6. PUT sube las imágenes solo si el negocio es del usuario (el ajeno recibe 403 y no sube nada)', async () => {
    const { app, storage } = crearApp();
    const creado = await base(request(app).post('/api/negocios').set('Cookie', usuarios.a.cookies));
    const negocioId = creado.body.data.id as string;

    const ajeno = await request(app)
      .put(`/api/negocios/${negocioId}`)
      .set('Cookie', usuarios.b.cookies)
      .field('descripcion', 'intento ajeno')
      .attach('logo', pngBuffer(), { filename: 'logo.png', contentType: 'image/png' });

    assert.equal(ajeno.status, 403);
    assert.equal(storage.uploads.length, 0);

    const propio = await request(app)
      .put(`/api/negocios/${negocioId}`)
      .set('Cookie', usuarios.a.cookies)
      .field('descripcion', 'Nueva descripción')
      .attach('logo', pngBuffer(), { filename: 'logo.png', contentType: 'image/png' });

    assert.equal(propio.status, 200, JSON.stringify(propio.body));
    assert.equal(storage.uploads.length, 1);
    assert.equal(storage.uploads[0].scopeId, negocioId);
    assert.equal(propio.body.data.logoUrl, `https://storage.test/${storage.uploads[0].fileKey}`);
  });
});
