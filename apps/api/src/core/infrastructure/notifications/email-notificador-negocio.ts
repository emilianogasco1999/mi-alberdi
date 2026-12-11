import type {
  INotificadorNegocio,
  NegocioNotificacionPayload,
  NegocioRechazadoPayload,
} from '../../domain/ports/notificador-negocio.port.js';
import type { SendEmailPayload } from '../../domain/ports/email.service.port.js';
import { prisma } from '../database/prisma.service.js';
import { getEmailService } from '../email/email.provider.js';
import {
  buildNegocioAprobadoEmail,
  buildNegocioCreadoEmail,
  buildNegocioRechazadoEmail,
  type NegocioEmailParams,
} from '../email/negocio-estado-email.templates.js';
import { buildAdminNuevoNegocioEmail } from '../email/admin-alert-email.templates.js';
import {
  resolveAdminAlertRecipients,
  type FindAdminEmails,
} from './admin-alert-recipients.js';

export interface ContactoPropietario {
  email: string;
  nombre: string | null;
}

export type BuscarContactoPropietario = (propietarioId: string) => Promise<ContactoPropietario | null>;

export const buscarContactoEnDb: BuscarContactoPropietario = async (propietarioId) => {
  const user = await prisma.user.findUnique({
    where: { id: propietarioId },
    select: { email: true, name: true },
  });
  return user ? { email: user.email, nombre: user.name } : null;
};

/**
 * Emails the business owner on review events (HU-12 / S5).
 * The email service is resolved on each send, so tests can swap it with setEmailService.
 */
export class EmailNotificadorNegocio implements INotificadorNegocio {
  constructor(
    private readonly buscarContacto: BuscarContactoPropietario = buscarContactoEnDb,
    private readonly findAdminEmails?: FindAdminEmails,
  ) {}

  async negocioCreado(p: NegocioNotificacionPayload): Promise<void> {
    const contacto = await this.buscarContacto(p.propietarioId);
    if (contacto) {
      await getEmailService().sendEmail(
        buildNegocioCreadoEmail({
          to: contacto.email,
          nombre: contacto.nombre,
          nombreComercial: p.nombreComercial,
        }),
      );
    } else {
      console.warn(
        `[notificador-negocio] propietario sin contacto negocioId=${p.negocioId}`,
      );
    }

    const adminEmails = await resolveAdminAlertRecipients({
      findAdminEmails: this.findAdminEmails,
      excludeEmail: contacto?.email,
    });
    for (const adminEmail of adminEmails) {
      try {
        await getEmailService().sendEmail(
          buildAdminNuevoNegocioEmail({
            to: adminEmail,
            nombreComercial: p.nombreComercial,
            propietarioNombre: contacto?.nombre,
          }),
        );
      } catch (error) {
        console.error(
          `[notificador-negocio] error enviando aviso admin a ${adminEmail}:`,
          error,
        );
      }
    }
  }

  async negocioAprobado(p: NegocioNotificacionPayload): Promise<void> {
    await this.enviar(p, buildNegocioAprobadoEmail);
  }

  async negocioRechazado(p: NegocioRechazadoPayload): Promise<void> {
    await this.enviar(p, (params) => buildNegocioRechazadoEmail({ ...params, motivo: p.motivo }));
  }

  private async enviar(
    p: NegocioNotificacionPayload,
    build: (params: NegocioEmailParams) => SendEmailPayload,
  ): Promise<void> {
    const contacto = await this.buscarContacto(p.propietarioId);
    if (!contacto) {
      console.warn(`[notificador-negocio] propietario sin contacto negocioId=${p.negocioId}`);
      return;
    }
    await getEmailService().sendEmail(
      build({ to: contacto.email, nombre: contacto.nombre, nombreComercial: p.nombreComercial }),
    );
  }
}
