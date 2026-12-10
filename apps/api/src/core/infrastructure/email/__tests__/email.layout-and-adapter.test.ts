import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import type { Transporter } from 'nodemailer';
import { renderBaseEmailLayout } from '../base-email.layout.js';
import { buildVerificationEmail } from '../verification-email.template.js';
import { NodemailerEmailService } from '../nodemailer-email.service.js';

describe('Email Base Layout & Templates (SUB-BE-11.1)', () => {
  it('renderBaseEmailLayout incluye header, logo, categoría, footer y estilos responsive', () => {
    const html = renderBaseEmailLayout({
      category: 'Negocio',
      title: 'Tu negocio fue aprobado',
      paragraphs: ['Ya podés gestionar tu perfil comercial.'],
      highlightText: 'Recordá completar tus horarios de atención.',
      cta: { label: 'Ir al panel', url: 'https://mialberdi.com.ar/panel' },
      year: 2026,
    });

    assert.match(html, /Mi Alberdi/);
    assert.match(html, /cid:logo-mialberdi/);
    assert.match(html, /Negocio/);
    assert.match(html, /#114b33/);
    assert.match(html, /#f2e5c9/);
    assert.match(html, /Tu negocio fue aprobado/);
    assert.match(html, /Recordá completar tus horarios de atención\./);
    assert.match(html, /Ir al panel/);
    assert.match(html, /soporte@mialberdi\.com/);
    assert.match(html, /© 2026 Mi Alberdi · Juan Bautista Alberdi, Tucumán/);
    assert.match(html, /@media only screen and \(max-width: 620px\)/);
  });

  it('renderBaseEmailLayout escapa HTML peligroso en título, párrafos y CTA', () => {
    const html = renderBaseEmailLayout({
      category: '<script>alert(1)</script>',
      title: 'Hola <img src=x onerror=alert(1)>',
      paragraphs: ['Texto con <script>bad()</script>'],
      cta: { label: 'Click <b>aquí</b>', url: 'https://mialberdi.com.ar/?q="test"' },
    });

    assert.doesNotMatch(html, /<script>/);
    assert.doesNotMatch(html, /<img src=x/);
    assert.match(html, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
    assert.match(html, /&lt;img src=x onerror=alert\(1\)&gt;/);
  });

  it('buildVerificationEmail usa el layout base con categoría Cuenta y enlace de verificación', () => {
    const payload = buildVerificationEmail({
      to: 'vecino@example.com',
      nombre: 'Juan',
      url: 'http://localhost:4000/api/auth/verify-email?token=abc123',
    });

    assert.equal(payload.to, 'vecino@example.com');
    assert.match(payload.subject, /Confirmá tu dirección de email/);
    assert.match(payload.html, /Mi Alberdi/);
    assert.match(payload.html, /Cuenta/);
    assert.match(payload.html, /Hola Juan/);
    assert.match(payload.html, /Verificar mi email/);
    assert.match(payload.html, /http:\/\/localhost:4000\/api\/auth\/verify-email\?token=abc123/);
    assert.match(payload.text, /http:\/\/localhost:4000\/api\/auth\/verify-email\?token=abc123/);
  });
});

describe('NodemailerEmailService (SUB-BE-11.1)', () => {
  it('envía correo cuando hay credenciales SMTP configuradas', async () => {
    const sent: unknown[] = [];
    const fakeTransporter = {
      sendMail: async (mail: unknown) => {
        sent.push(mail);
      },
    } as unknown as Transporter;

    const service = new NodemailerEmailService(
      {
        host: 'smtp.gmail.com',
        port: 465,
        secure: true,
        user: 'user@gmail.com',
        pass: 'app-pass',
        from: 'Mi Alberdi <no-reply@mialberdi.com.ar>',
      },
      fakeTransporter,
    );

    await service.sendEmail({
      to: 'dest@example.com',
      subject: 'Prueba',
      text: 'Hola',
      html: '<p>Hola</p>',
    });

    assert.equal(sent.length, 1);
  });

  it('envía correo sin credenciales cuando apunta a relay local (Mailpit)', async () => {
    const sent: unknown[] = [];
    const fakeTransporter = {
      sendMail: async (mail: unknown) => {
        sent.push(mail);
      },
    } as unknown as Transporter;

    const service = new NodemailerEmailService(
      {
        host: 'localhost',
        port: 1025,
        secure: false,
        user: '',
        pass: '',
        from: 'Mi Alberdi <no-reply@mialberdi.com.ar>',
      },
      fakeTransporter,
    );

    await service.sendEmail({
      to: 'dest@example.com',
      subject: 'Prueba Mailpit',
      text: 'Hola Mailpit',
      html: '<p>Hola Mailpit</p>',
    });

    assert.equal(sent.length, 1);
  });

  it('no intenta enviar si es host remoto sin credenciales', async () => {
    const sent: unknown[] = [];
    const fakeTransporter = {
      sendMail: async (mail: unknown) => {
        sent.push(mail);
      },
    } as unknown as Transporter;

    const service = new NodemailerEmailService(
      {
        host: 'smtp.gmail.com',
        port: 465,
        secure: true,
        user: '',
        pass: '',
        from: 'Mi Alberdi <no-reply@mialberdi.com.ar>',
      },
      fakeTransporter,
    );

    await service.sendEmail({
      to: 'dest@example.com',
      subject: 'Simulado',
      text: 'Hola',
      html: '<p>Hola</p>',
    });

    assert.equal(sent.length, 0);
  });
});
