import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { createApp } from '../../../../app.js';
import { buildVerificationEmail } from '@core/infrastructure/email/verification-email.template.js';
import { InMemoryEmailService } from '@core/infrastructure/email/in-memory-email.service.js';
import { NodemailerEmailService } from '@core/infrastructure/email/nodemailer-email.service.js';
import {
  getEmailService,
  resetEmailService,
  setEmailService,
} from '@core/infrastructure/email/email.provider.js';

describe('Integración: Rate limiting y servicio de correo de verificación (SUB-BE-17.1)', () => {
  const app = createApp();

  it('1. POST /api/auth/send-verification-email bloquea con 429 tras 5 intentos', async () => {
    const body = { email: 'no-existe@test.mialberdi.local' };

    for (let attempt = 1; attempt <= 5; attempt++) {
      const res = await request(app)
        .post('/api/auth/send-verification-email')
        .send(body);
      assert.notEqual(
        res.status,
        429,
        `el intento ${attempt} no debería estar bloqueado por rate limit`,
      );
    }

    const blocked = await request(app)
      .post('/api/auth/send-verification-email')
      .send(body);
    assert.equal(blocked.status, 429);
    assert.equal(blocked.body.error.code, 'AUTH_RATE_LIMIT');
  });

  it('2. buildVerificationEmail genera HTML seguro (escapa XSS) e incluye link y destinatario', () => {
    const payload = buildVerificationEmail({
      to: 'vecina@alberdi.com',
      nombre: '<script>alert(1)</script>María',
      url: 'http://localhost:4000/api/auth/verify-email?token=abc123',
    });

    assert.equal(payload.to, 'vecina@alberdi.com');
    assert.ok(payload.subject.includes('Verificá tu correo'));
    assert.ok(payload.text.includes('token=abc123'));
    assert.ok(payload.html.includes('token=abc123'));
    assert.equal(payload.html.includes('<script>'), false);
    assert.ok(payload.html.includes('&lt;script&gt;'));
  });

  it('3. InMemoryEmailService y email.provider permiten capturar envíos y restaurar', async () => {
    const memoryService = new InMemoryEmailService();
    setEmailService(memoryService);

    await getEmailService().sendEmail({
      to: 'test@alberdi.com',
      subject: 'Prueba',
      text: 'Texto',
      html: '<p>Texto</p>',
    });

    assert.equal(memoryService.sentEmails.length, 1);
    assert.equal(memoryService.sentEmails[0].to, 'test@alberdi.com');

    resetEmailService();
    assert.ok(getEmailService() instanceof NodemailerEmailService);
  });

  it('4. NodemailerEmailService no falla cuando SMTP_USER/SMTP_PASS no están configurados', async () => {
    const service = new NodemailerEmailService();
    await assert.doesNotReject(async () => {
      await service.sendEmail({
        to: 'test@alberdi.com',
        subject: 'Simulado',
        text: 'Contenido',
        html: '<p>Contenido</p>',
      });
    });
  });
});
