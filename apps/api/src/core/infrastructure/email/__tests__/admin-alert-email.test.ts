import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildAdminNuevoNegocioEmail,
  buildAdminNuevoUsuarioEmail,
} from '../admin-alert-email.templates.js';
import { resolveAdminAlertRecipients } from '../../notifications/admin-alert-recipients.js';
import { EmailNotificadorNegocio } from '../../notifications/email-notificador-negocio.js';
import { dispatchAdminNewUserAlert } from '../../auth/better-auth.config.js';
import { InMemoryEmailService } from '../in-memory-email.service.js';
import { resetEmailService, setEmailService } from '../email.provider.js';

describe('Avisos al Administrador: Nuevo Negocio y Nuevo Usuario (SUB-BE-11.5)', () => {
  const emailService = new InMemoryEmailService();
  const originalAdminEnv = process.env.ADMIN_ALERT_EMAILS;

  beforeEach(() => {
    emailService.clear();
    setEmailService(emailService);
    delete process.env.ADMIN_ALERT_EMAILS;
  });

  afterEach(() => {
    resetEmailService();
    if (originalAdminEnv === undefined) {
      delete process.env.ADMIN_ALERT_EMAILS;
    } else {
      process.env.ADMIN_ALERT_EMAILS = originalAdminEnv;
    }
  });

  it('buildAdminNuevoNegocioEmail usa el layout base con categoría Admin y link al panel', () => {
    const payload = buildAdminNuevoNegocioEmail({
      to: 'admin@mialberdi.com',
      nombreComercial: 'Phapatus <Calzados>',
      propietarioNombre: 'Juan',
      panelUrl: 'https://mialberdi.com.ar/admin',
    });

    assert.equal(payload.to, 'admin@mialberdi.com');
    assert.match(payload.subject, /Nuevo negocio pendiente de revisión/);
    assert.match(payload.html, /Admin/);
    assert.match(payload.html, /Nuevo negocio registrado/);
    assert.match(payload.html, /Phapatus &lt;Calzados&gt;/);
    assert.doesNotMatch(payload.html, /<Calzados>/);
    assert.match(payload.html, /Revisar en el panel/);
    assert.match(payload.html, /https:\/\/mialberdi\.com\.ar\/admin/);
  });

  it('buildAdminNuevoUsuarioEmail usa el layout base con categoría Admin y datos del usuario', () => {
    const payload = buildAdminNuevoUsuarioEmail({
      to: 'admin@mialberdi.com',
      nombreUsuario: 'María <Vecina>',
      emailUsuario: 'maria@mialberdi.com',
      rol: 'vecino',
      origen: 'Registro público',
      panelUrl: 'https://mialberdi.com.ar/admin',
    });

    assert.equal(payload.to, 'admin@mialberdi.com');
    assert.match(payload.subject, /Nuevo usuario registrado/);
    assert.match(payload.html, /Admin/);
    assert.match(payload.html, /María &lt;Vecina&gt;/);
    assert.match(payload.html, /maria@mialberdi\.com/);
    assert.match(payload.html, /Ir al panel de admin/);
    assert.match(payload.html, /https:\/\/mialberdi\.com\.ar\/admin/);
  });

  it('resolveAdminAlertRecipients prioriza ADMIN_ALERT_EMAILS y hace fallback a usuarios admin en DB', async () => {
    const fromEnv = await resolveAdminAlertRecipients({
      envValue: 'ops@mialberdi.com, ADMIN@mialberdi.com, ops@mialberdi.com',
      findAdminEmails: async () => ['db-admin@mialberdi.com'],
    });
    assert.deepEqual(fromEnv, ['ops@mialberdi.com', 'ADMIN@mialberdi.com']);

    const fromDb = await resolveAdminAlertRecipients({
      envValue: '   ',
      findAdminEmails: async () => [
        'admin1@mialberdi.com',
        'admin2@mialberdi.com',
        'admin1@mialberdi.com',
      ],
      excludeEmail: 'admin2@mialberdi.com',
    });
    assert.deepEqual(fromDb, ['admin1@mialberdi.com']);
  });

  it('EmailNotificadorNegocio.negocioCreado envía email al dueño y aviso a los admins', async () => {
    const notificador = new EmailNotificadorNegocio(
      async () => ({ email: 'dueno@mialberdi.com', nombre: 'Carlos' }),
      async () => ['admin1@mialberdi.com', 'admin2@mialberdi.com'],
    );

    await notificador.negocioCreado({
      negocioId: 'neg-1',
      nombreComercial: 'Ferretería Central',
      propietarioId: 'user-1',
    });

    assert.equal(emailService.sentEmails.length, 3);
    assert.equal(emailService.sentEmails[0].to, 'dueno@mialberdi.com');
    assert.match(emailService.sentEmails[0].subject, /creaste tu negocio/i);

    assert.equal(emailService.sentEmails[1].to, 'admin1@mialberdi.com');
    assert.match(emailService.sentEmails[1].subject, /Nuevo negocio pendiente de revisión/);

    assert.equal(emailService.sentEmails[2].to, 'admin2@mialberdi.com');
    assert.match(emailService.sentEmails[2].html, /\/admin/);
  });

  it('dispatchAdminNewUserAlert envía aviso a cada administrador cuando se registra un usuario', async () => {
    await dispatchAdminNewUserAlert(
      {
        email: 'nuevo@mialberdi.com',
        name: 'Vecino Nuevo',
        role: 'vecino',
        emailVerified: false,
      },
      async () => ['admin@mialberdi.com'],
    );

    assert.equal(emailService.sentEmails.length, 1);
    assert.equal(emailService.sentEmails[0].to, 'admin@mialberdi.com');
    assert.match(emailService.sentEmails[0].subject, /Nuevo usuario registrado/);
    assert.match(emailService.sentEmails[0].html, /nuevo@mialberdi\.com/);
  });
});
