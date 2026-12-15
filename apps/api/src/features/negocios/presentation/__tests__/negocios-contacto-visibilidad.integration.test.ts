import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import request from 'supertest';
import { createApp } from '../../../../app.js';
import { auth } from '@core/infrastructure/auth/better-auth.config.js';
import { prisma } from '@core/infrastructure/database/prisma.service.js';

describe('Integración SUB-BE-15.1: Visibilidad de datos de contacto y filtro en ficha pública', () => {
  const app = createApp();
  const sufijo = Date.now().toString(36);
  const emailCuenta = `cuenta-hu15-${sufijo}@mialberdi.com.ar`;
  const emailContactoInicial = `contacto-hu15-${sufijo}@comercio.com.ar`;
  const emailContactoActualizado = `ventas-hu15-${sufijo}@comercio.com.ar`;
  const password = 'Password123!';

  let cookies: string[] = [];
  let negocioId = '';
  let negocioSlug = '';

  before(async () => {
    await auth.api.createUser({
      body: { name: 'Comerciante HU15', email: emailCuenta, password },
    });
    await prisma.user.update({
      where: { email: emailCuenta },
      data: { role: 'comerciante', emailVerified: true },
    });

    const login = await request(app)
      .post('/api/auth/sign-in/email')
      .send({ email: emailCuenta, password });
    cookies = (login.headers['set-cookie'] as unknown as string[]) || [];

    const created = await request(app)
      .post('/api/negocios')
      .set('Cookie', cookies)
      .send({
        nombre: `Comercio Contacto ${sufijo}`,
        tipo: 'COMERCIO',
        telefono: '+54 9 381 555-7788',
        direccion: 'Av. Campero 500',
        telefonoLinea: '3865489900',
        emailContacto: emailContactoInicial,
        instagram: '@comercio.hu15',
        facebookUrl: 'https://facebook.com/comerciohu15',
        tiktokHandle: 'comercio.hu15',
        sitioWebUrl: 'https://comerciohu15.com.ar',
      });

    assert.equal(created.status, 201, JSON.stringify(created.body));
    negocioId = created.body.data.id;
    negocioSlug = created.body.data.slug;

    await prisma.negocio.update({
      where: { id: negocioId },
      data: { estado: 'activo' },
    });
  });

  after(async () => {
    if (negocioId) {
      await prisma.negocio.deleteMany({ where: { id: negocioId } });
    }
    await prisma.user.deleteMany({ where: { email: emailCuenta } });
  });

  it('1. por defecto los 7 flags son true y todos los canales se ven en el endpoint público', async () => {
    const detalle = await request(app)
      .get(`/api/negocios/${negocioId}`)
      .set('Cookie', cookies);

    assert.equal(detalle.status, 200);
    assert.equal(detalle.body.data.mostrarWhatsapp, true);
    assert.equal(detalle.body.data.mostrarTelefono, true);
    assert.equal(detalle.body.data.mostrarEmail, true);
    assert.equal(detalle.body.data.mostrarInstagram, true);
    assert.equal(detalle.body.data.mostrarFacebook, true);
    assert.equal(detalle.body.data.mostrarTiktok, true);
    assert.equal(detalle.body.data.mostrarSitioWeb, true);
    assert.equal(detalle.body.data.emailContacto, emailContactoInicial);

    const publico = await request(app).get(`/api/negocios/publico/${negocioSlug}`);
    assert.equal(publico.status, 200);
    assert.equal(publico.body.data.whatsappPrincipal, '+54 9 381 555-7788');
    assert.equal(publico.body.data.telefonoLinea, '3865489900');
    assert.equal(publico.body.data.emailContacto, emailContactoInicial);
    assert.equal(publico.body.data.instagramHandle, '@comercio.hu15');
    assert.equal(publico.body.data.facebookUrl, 'https://facebook.com/comerciohu15');
    assert.equal(publico.body.data.tiktokHandle, 'comercio.hu15');
    assert.equal(publico.body.data.sitioWebUrl, 'https://comerciohu15.com.ar');
  });

  it('2. el email de contacto es independiente del email de la cuenta y nunca se sincroniza', async () => {
    const res = await request(app)
      .put(`/api/negocios/${negocioId}`)
      .set('Cookie', cookies)
      .send({
        emailContacto: emailContactoActualizado,
      });

    assert.equal(res.status, 200, JSON.stringify(res.body));
    assert.equal(res.body.data.emailContacto, emailContactoActualizado);

    const user = await prisma.user.findUnique({
      where: { email: emailCuenta },
      select: { email: true },
    });
    assert.equal(user?.email, emailCuenta);
    assert.notEqual(emailContactoActualizado, emailCuenta);

    // También debe poder quedar en null sin heredar el email de la cuenta
    const clearEmail = await request(app)
      .put(`/api/negocios/${negocioId}`)
      .set('Cookie', cookies)
      .send({ emailContacto: null });
    assert.equal(clearEmail.status, 200);
    assert.equal(clearEmail.body.data.emailContacto, null);

    // Restaurar para las pruebas de visibilidad
    await request(app)
      .put(`/api/negocios/${negocioId}`)
      .set('Cookie', cookies)
      .send({ emailContacto: emailContactoActualizado });
  });

  it('3. al ocultar canales en PUT /api/negocios/:id, la ficha pública devuelve null pero el dueño conserva los datos', async () => {
    const updateRes = await request(app)
      .put(`/api/negocios/${negocioId}`)
      .set('Cookie', cookies)
      .send({
        mostrarWhatsapp: false,
        mostrarTelefono: false,
        mostrarEmail: false,
        mostrarInstagram: true,
        mostrarFacebook: false,
        mostrarTiktok: true,
        mostrarSitioWeb: false,
      });

    assert.equal(updateRes.status, 200, JSON.stringify(updateRes.body));

    // Reactivar estado activo (la edición de un comercio activo lo mantiene activo, pero aseguramos)
    await prisma.negocio.update({ where: { id: negocioId }, data: { estado: 'activo' } });

    const detalle = await request(app)
      .get(`/api/negocios/${negocioId}`)
      .set('Cookie', cookies);
    assert.equal(detalle.status, 200);
    assert.equal(detalle.body.data.whatsappPrincipal, '+54 9 381 555-7788');
    assert.equal(detalle.body.data.telefonoLinea, '3865489900');
    assert.equal(detalle.body.data.emailContacto, emailContactoActualizado);
    assert.equal(detalle.body.data.mostrarWhatsapp, false);
    assert.equal(detalle.body.data.mostrarInstagram, true);

    const publico = await request(app).get(`/api/negocios/publico/${negocioSlug}`);
    assert.equal(publico.status, 200);
    assert.equal(publico.body.data.whatsappPrincipal, null);
    assert.equal(publico.body.data.whatsappMensajeDefault, null);
    assert.equal(publico.body.data.telefonoLinea, null);
    assert.equal(publico.body.data.emailContacto, null);
    assert.equal(publico.body.data.facebookUrl, null);
    assert.equal(publico.body.data.sitioWebUrl, null);
    assert.equal(publico.body.data.instagramHandle, '@comercio.hu15');
    assert.equal(publico.body.data.tiktokHandle, 'comercio.hu15');
  });

  it('4. rechaza con 400 formatos inválidos en emailContacto o sitioWebUrl', async () => {
    const res = await request(app)
      .put(`/api/negocios/${negocioId}`)
      .set('Cookie', cookies)
      .send({
        emailContacto: 'no-es-email',
        sitioWebUrl: 'no-es-url',
      });

    assert.equal(res.status, 400);
    assert.equal(res.body.ok, false);
  });
});
