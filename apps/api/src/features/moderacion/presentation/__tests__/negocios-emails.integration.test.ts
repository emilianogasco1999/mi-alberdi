import assert from 'node:assert/strict';
import { after, before, beforeEach, describe, it } from 'node:test';
import request from 'supertest';
import { createApp } from '../../../../app.js';
import { auth } from '@core/infrastructure/auth/better-auth.config.js';
import { prisma } from '@core/infrastructure/database/prisma.service.js';
import { InMemoryEmailService } from '@core/infrastructure/email/in-memory-email.service.js';
import { resetEmailService, setEmailService } from '@core/infrastructure/email/email.provider.js';

const RUN_ID = Date.now();
const PASSWORD = 'PasswordSegura2026!';
const emailFor = (label: string) => `negmail-${label}-${RUN_ID}@test.mialberdi.local`;
const ROLES = ['comerciante', 'moderador', 'admin'] as const;

describe('Integración HU-12 (S5): emails de estado del negocio', () => {
  const app = createApp();
  const emails = new InMemoryEmailService();
  const cookies = new Map<string, string[]>();
  const negociosCreados: string[] = [];

  const crearUsuario = async (rol: string): Promise<void> => {
    const email = emailFor(rol);
    await auth.api.createUser({ body: { name: `Usuario ${rol}`, email, password: PASSWORD } });
    await prisma.user.update({ where: { email }, data: { role: rol, emailVerified: true } });
    const login = await request(app).post('/api/auth/sign-in/email').send({ email, password: PASSWORD });
    cookies.set(rol, (login.headers['set-cookie'] as unknown as string[]) ?? []);
  };

  const cookie = (rol: string) => cookies.get(rol) ?? [];

  const crearNegocio = async (rol: string, nombre: string) => {
    const res = await request(app)
      .post('/api/negocios')
      .set('Cookie', cookie(rol))
      .send({ nombre, tipo: 'COMERCIO', telefono: '+54 9 3865 112233', direccion: 'Av. Campero 450' });
    assert.equal(res.status, 201, JSON.stringify(res.body));
    negociosCreados.push(res.body.data.id);
    return res.body.data as { id: string };
  };

  const resolver = (id: string, body: Record<string, unknown>) =>
    request(app).patch(`/api/moderacion/negocios/${id}/resolver`).set('Cookie', cookie('moderador')).send(body);

  before(async () => {
    setEmailService(emails);
    for (const rol of ROLES) await crearUsuario(rol);
  });

  beforeEach(() => emails.clear());

  after(async () => {
    resetEmailService();
    await prisma.negocio.deleteMany({ where: { id: { in: negociosCreados } } });
    await prisma.user.deleteMany({ where: { email: { in: ROLES.map(emailFor) } } });
  });

  it('al crear un negocio el dueño recibe el email de felicitaciones y los admins reciben aviso', async () => {
    const nombre = `Panaderia <Mail> ${RUN_ID}`;
    await crearNegocio('comerciante', nombre);

    const duenoMails = emails.sentEmails.filter((m) => m.to === emailFor('comerciante'));
    assert.equal(duenoMails.length, 1);
    const [mail] = duenoMails;
    assert.match(mail.subject, /creaste tu negocio/i);
    assert.match(mail.text, new RegExp(`Panaderia <Mail> ${RUN_ID}`));
    assert.match(mail.text, /revisión/i);
    assert.match(mail.html, /Panaderia &lt;Mail&gt;/, 'el nombre se escapa en el HTML');

    const adminMails = emails.sentEmails.filter((m) => m.to === emailFor('admin'));
    assert.equal(adminMails.length, 1);
    assert.match(adminMails[0].subject, /Nuevo negocio pendiente de revisión/i);
    assert.match(adminMails[0].html, /\/admin/);
  });

  it('un negocio creado por admin queda activo y no envía email de revisión', async () => {
    await crearNegocio('admin', `Admin directo ${RUN_ID}`);
    assert.equal(emails.sentEmails.length, 0);
  });

  it('al aprobar, el dueño recibe el email de negocio aprobado', async () => {
    const negocio = await crearNegocio('comerciante', `Aprobable ${RUN_ID}`);
    emails.clear();

    const res = await resolver(negocio.id, { decision: 'aprobar' });
    assert.equal(res.status, 200, JSON.stringify(res.body));

    assert.equal(emails.sentEmails.length, 1);
    const [mail] = emails.sentEmails;
    assert.equal(mail.to, emailFor('comerciante'));
    assert.match(mail.subject, /aprobado/i);
    assert.match(mail.text, new RegExp(`Aprobable ${RUN_ID}`));
  });

  it('al rechazar, el dueño recibe el email de rechazo con el motivo', async () => {
    const negocio = await crearNegocio('comerciante', `Rechazable ${RUN_ID}`);
    emails.clear();

    const motivo = 'La dirección no corresponde a Alberdi';
    const res = await resolver(negocio.id, { decision: 'rechazar', motivo });
    assert.equal(res.status, 200, JSON.stringify(res.body));

    assert.equal(emails.sentEmails.length, 1);
    const [mail] = emails.sentEmails;
    assert.equal(mail.to, emailFor('comerciante'));
    assert.match(mail.subject, /rechazado/i);
    assert.match(mail.text, new RegExp(motivo));
    assert.match(mail.html, new RegExp(motivo));
  });

  it('si el envío falla, la resolución igual responde 200 y queda persistida', async () => {
    const negocio = await crearNegocio('comerciante', `Falla SMTP ${RUN_ID}`);
    setEmailService({
      sendEmail: async () => {
        throw new Error('SMTP caído');
      },
    });
    try {
      const res = await resolver(negocio.id, { decision: 'aprobar' });
      assert.equal(res.status, 200, JSON.stringify(res.body));
      const enDb = await prisma.negocio.findUnique({ where: { id: negocio.id } });
      assert.equal(enDb?.estado, 'activo');
    } finally {
      setEmailService(emails);
    }
  });
});
