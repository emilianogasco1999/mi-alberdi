import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildNegocioAprobadoEmail,
  buildNegocioCreadoEmail,
  buildNegocioRechazadoEmail,
} from '../negocio-estado-email.templates.js';
import { buildSolicitudVerificacionEmail } from '../verificacion-solicitud-email.template.js';
import { InMemoryEmailService } from '../in-memory-email.service.js';
import { resetEmailService, setEmailService } from '../email.provider.js';
import { EmailNotificadorVerificacion } from '../../notifications/email-notificador-verificacion.js';

describe('Templates y Notificador de Negocio y Solicitudes (SUB-BE-11.4)', () => {
  const emailService = new InMemoryEmailService();

  beforeEach(() => {
    emailService.clear();
    setEmailService(emailService);
  });

  afterEach(() => {
    resetEmailService();
  });

  it('buildNegocioCreadoEmail usa el layout base con categoría Negocio y estado En revisión', () => {
    const payload = buildNegocioCreadoEmail({
      to: 'dueno@mialberdi.com',
      nombre: 'Carlos',
      nombreComercial: 'Phapatus Calzados',
    });

    assert.equal(payload.to, 'dueno@mialberdi.com');
    assert.match(payload.subject, /Felicitaciones, creaste tu negocio/);
    assert.match(payload.html, /Mi Alberdi/);
    assert.match(payload.html, /Negocio/);
    assert.match(payload.html, /¡Felicitaciones, creaste tu negocio!/);
    assert.match(payload.html, /Phapatus Calzados/);
    assert.match(payload.html, /En revisión/);
    assert.match(payload.html, /Ver mis negocios/);
    assert.match(payload.text, /revisión/i);
  });

  it('buildNegocioAprobadoEmail usa el layout base con CTA Ver mi ficha pública', () => {
    const payload = buildNegocioAprobadoEmail({
      to: 'dueno@mialberdi.com',
      nombre: 'Carlos',
      nombreComercial: 'Phapatus Calzados',
    });

    assert.match(payload.subject, /negocio fue aprobado/i);
    assert.match(payload.html, /Negocio/);
    assert.match(payload.html, /¡Tu negocio ya está publicado!/);
    assert.match(payload.html, /Phapatus Calzados/);
    assert.match(payload.html, /Ver mi ficha pública/);
  });

  it('buildNegocioRechazadoEmail incluye motivo, soporta cancelación y escapa HTML', () => {
    const rechazado = buildNegocioRechazadoEmail({
      to: 'dueno@mialberdi.com',
      nombre: 'Carlos',
      nombreComercial: 'Ferretería <Sur>',
      motivo: 'Dirección incompleta <script>x</script>',
    });

    assert.match(rechazado.subject, /rechazado/i);
    assert.match(rechazado.html, /Actualización sobre tu negocio/);
    assert.match(rechazado.html, /Ferretería &lt;Sur&gt;/);
    assert.match(rechazado.html, /Motivo: Dirección incompleta &lt;script&gt;x&lt;\/script&gt;/);
    assert.doesNotMatch(rechazado.html, /<script>/);
    assert.match(rechazado.html, /Editar mi negocio/);

    const cancelado = buildNegocioRechazadoEmail({
      to: 'dueno@mialberdi.com',
      nombreComercial: 'Ferretería Sur',
      motivo: 'Cancelado por el titular',
      tipo: 'cancelado',
    });
    assert.match(cancelado.subject, /cancelado/i);
    assert.match(cancelado.html, /Cancelado por el titular/);
  });

  it('buildSolicitudVerificacionEmail renderiza variantes recibida, aprobada y rechazada con motivo', () => {
    const recibida = buildSolicitudVerificacionEmail({
      to: 'dueno@mialberdi.com',
      nombre: 'Ana',
      nombreComercial: 'Phapatus Calzados',
      estado: 'recibida',
    });
    assert.match(recibida.subject, /Recibimos tu solicitud de verificación/);
    assert.match(recibida.html, /Solicitudes/);
    assert.match(recibida.html, /Estado de tu solicitud de verificación/);
    assert.match(recibida.html, /Recibida \(en análisis\)/);
    assert.match(recibida.html, /Ver estado en mi panel/);

    const aprobada = buildSolicitudVerificacionEmail({
      to: 'dueno@mialberdi.com',
      nombre: 'Ana',
      nombreComercial: 'Phapatus Calzados',
      estado: 'aprobada',
    });
    assert.match(aprobada.subject, /solicitud de verificación fue aprobada/i);
    assert.match(aprobada.html, /Aprobada \(insignia activa\)/);

    const rechazada = buildSolicitudVerificacionEmail({
      to: 'dueno@mialberdi.com',
      nombre: 'Ana',
      nombreComercial: 'Phapatus Calzados',
      estado: 'rechazada',
      motivoRechazo: 'La foto del comprobante está borrosa',
    });
    assert.match(rechazada.subject, /solicitud de verificación/i);
    assert.match(rechazada.html, /Rechazada/);
    assert.match(rechazada.html, /La foto del comprobante está borrosa/);
  });

  it('EmailNotificadorVerificacion envía emails al recibir y al resolver solicitudes', async () => {
    const notificador = new EmailNotificadorVerificacion(async () => ({
      email: 'comerciante@mialberdi.com',
      nombre: 'Comerciante Prueba',
    }));

    await notificador.solicitudRecibida({
      negocioId: 'neg-1',
      nombreComercial: 'Panadería Central',
      solicitanteId: 'user-1',
    });

    await notificador.solicitudResuelta({
      negocioId: 'neg-1',
      nombreComercial: 'Panadería Central',
      solicitanteId: 'user-1',
      estado: 'aprobada',
    });

    await notificador.solicitudResuelta({
      negocioId: 'neg-1',
      nombreComercial: 'Panadería Central',
      solicitanteId: 'user-1',
      estado: 'rechazada',
      motivoRechazo: 'Falta constancia de AFIP',
    });

    assert.equal(emailService.sentEmails.length, 3);
    assert.match(emailService.sentEmails[0].subject, /Recibimos tu solicitud/);
    assert.match(emailService.sentEmails[1].subject, /aprobada/i);
    assert.match(emailService.sentEmails[2].html, /Falta constancia de AFIP/);
  });
});
