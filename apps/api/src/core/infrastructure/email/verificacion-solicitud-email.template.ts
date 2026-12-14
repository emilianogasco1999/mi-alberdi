import type { SendEmailPayload } from '../../domain/ports/email.service.port.js';
import { renderBaseEmailLayout } from './base-email.layout.js';

export type EstadoSolicitudVerificacionEmail =
  | 'recibida'
  | 'aprobada'
  | 'rechazada';

export interface BuildSolicitudVerificacionEmailParams {
  to: string;
  nombre?: string | null;
  nombreComercial: string;
  estado: EstadoSolicitudVerificacionEmail;
  motivoRechazo?: string | null;
  panelUrl?: string;
}

const getDefaultPanelUrl = (): string =>
  `${process.env.CORS_ORIGIN || 'http://localhost:3000'}/dashboard`;

export const buildSolicitudVerificacionEmail = (
  params: BuildSolicitudVerificacionEmailParams,
): SendEmailPayload => {
  const displayName = params.nombre?.trim() || 'vecino/a';
  const panelUrl = params.panelUrl?.trim() || getDefaultPanelUrl();

  let subject: string;
  let bodyParagraph: string;
  let highlightText: string;

  if (params.estado === 'recibida') {
    subject = 'Recibimos tu solicitud de verificación — Mi Alberdi';
    bodyParagraph = `Hola ${displayName}, recibimos tu solicitud de insignia de negocio verificado para "${params.nombreComercial}".`;
    highlightText =
      'Estado: Recibida (en análisis). Nuestro equipo revisará la documentación y te avisaremos por email cuando sea resuelta.';
  } else if (params.estado === 'aprobada') {
    subject = 'Tu solicitud de verificación fue aprobada — Mi Alberdi';
    bodyParagraph = `Hola ${displayName}, resolvimos tu solicitud de insignia de negocio verificado para "${params.nombreComercial}".`;
    highlightText =
      'Estado: Aprobada (insignia activa). Tu comercio ya muestra la insignia de negocio verificado en Mi Alberdi.';
  } else {
    subject = 'Actualización sobre tu solicitud de verificación — Mi Alberdi';
    bodyParagraph = `Hola ${displayName}, resolvimos tu solicitud de insignia de negocio verificado para "${params.nombreComercial}" y no pudimos aprobarla en esta oportunidad.`;
    const motivo =
      params.motivoRechazo?.trim() ||
      'Revisá la documentación presentada y volvé a intentarlo.';
    highlightText = `Estado: Rechazada. Motivo: ${motivo}`;
  }

  const text = [
    bodyParagraph,
    '',
    highlightText,
    '',
    `Ver estado en mi panel: ${panelUrl}`,
  ].join('\n');

  const html = renderBaseEmailLayout({
    category: 'Solicitudes',
    previewText: `Estado de tu solicitud de verificación para "${params.nombreComercial}".`,
    title: 'Estado de tu solicitud de verificación',
    paragraphs: [bodyParagraph],
    highlightText,
    cta: {
      label: 'Ver estado en mi panel',
      url: panelUrl,
    },
    fallbackUrl: panelUrl,
  });

  return { to: params.to, subject, text, html };
};
