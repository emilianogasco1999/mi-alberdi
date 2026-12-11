import type {
  INotificadorVerificacion,
  VerificacionRecibidaPayload,
  VerificacionResueltaPayload,
} from '../../domain/ports/notificador-verificacion.port.js';
import type { SendEmailPayload } from '../../domain/ports/email.service.port.js';
import { getEmailService } from '../email/email.provider.js';
import { buildSolicitudVerificacionEmail } from '../email/verificacion-solicitud-email.template.js';
import {
  buscarContactoEnDb,
  type BuscarContactoPropietario,
} from './email-notificador-negocio.js';

export class EmailNotificadorVerificacion implements INotificadorVerificacion {
  constructor(
    private readonly buscarContacto: BuscarContactoPropietario = buscarContactoEnDb,
  ) {}

  async solicitudRecibida(p: VerificacionRecibidaPayload): Promise<void> {
    await this.enviar(p.solicitanteId, p.negocioId, (contacto) =>
      buildSolicitudVerificacionEmail({
        to: contacto.email,
        nombre: contacto.nombre,
        nombreComercial: p.nombreComercial,
        estado: 'recibida',
      }),
    );
  }

  async solicitudResuelta(p: VerificacionResueltaPayload): Promise<void> {
    await this.enviar(p.solicitanteId, p.negocioId, (contacto) =>
      buildSolicitudVerificacionEmail({
        to: contacto.email,
        nombre: contacto.nombre,
        nombreComercial: p.nombreComercial,
        estado: p.estado,
        motivoRechazo: p.motivoRechazo,
      }),
    );
  }

  private async enviar(
    solicitanteId: string,
    negocioId: string,
    build: (contacto: { email: string; nombre: string | null }) => SendEmailPayload,
  ): Promise<void> {
    const contacto = await this.buscarContacto(solicitanteId);
    if (!contacto) {
      console.warn(
        `[notificador-verificacion] solicitante sin contacto negocioId=${negocioId}`,
      );
      return;
    }
    await getEmailService().sendEmail(build(contacto));
  }
}
