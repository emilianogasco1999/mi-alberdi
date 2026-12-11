import type { SendEmailPayload } from '../../domain/ports/email.service.port.js';
import { renderBaseEmailLayout } from './base-email.layout.js';

export interface NegocioEmailParams {
  to: string;
  nombre?: string | null;
  nombreComercial: string;
  actionUrl?: string;
}

const saludo = (nombre?: string | null): string => nombre?.trim() || 'vecino/a';

const getAppBaseUrl = (): string =>
  process.env.CORS_ORIGIN || 'http://localhost:3000';

export const buildNegocioCreadoEmail = (
  params: NegocioEmailParams,
): SendEmailPayload => {
  const displayName = saludo(params.nombre);
  const actionUrl = params.actionUrl?.trim() || `${getAppBaseUrl()}/dashboard`;

  const subject = '¡Felicitaciones, creaste tu negocio en Mi Alberdi!';
  const text = [
    `Hola ${displayName},`,
    '',
    `Recibimos el alta de "${params.nombreComercial}".`,
    'Queda en revisión: nuestro equipo lo está revisando y te avisaremos por email apenas sea aprobado (demora estimada: 24 a 48 hs hábiles).',
    '',
    `Ver mis negocios: ${actionUrl}`,
  ].join('\n');

  const html = renderBaseEmailLayout({
    category: 'Negocio',
    previewText: `Recibimos el alta de "${params.nombreComercial}". Está en revisión.`,
    title: '¡Felicitaciones, creaste tu negocio!',
    paragraphs: [
      `Hola ${displayName}, recibimos el alta de "${params.nombreComercial}". Nuestro equipo lo está revisando y te avisaremos por email apenas sea aprobado.`,
    ],
    highlightText:
      'Estado actual: En revisión (demora estimada: 24 a 48 hs hábiles).',
    cta: {
      label: 'Ver mis negocios',
      url: actionUrl,
    },
    fallbackUrl: actionUrl,
  });

  return { to: params.to, subject, text, html };
};

export const buildNegocioAprobadoEmail = (
  params: NegocioEmailParams,
): SendEmailPayload => {
  const displayName = saludo(params.nombre);
  const actionUrl = params.actionUrl?.trim() || getAppBaseUrl();

  const subject = 'Tu negocio fue aprobado — Mi Alberdi';
  const text = [
    `Hola ${displayName},`,
    '',
    `Buenas noticias: "${params.nombreComercial}" fue aprobado y ya es visible para todos los vecinos de Alberdi.`,
    '',
    `Ver mi ficha pública: ${actionUrl}`,
  ].join('\n');

  const html = renderBaseEmailLayout({
    category: 'Negocio',
    previewText: `Buenas noticias: "${params.nombreComercial}" ya está publicado en Mi Alberdi.`,
    title: '¡Tu negocio ya está publicado!',
    paragraphs: [
      `Hola ${displayName}, buenas noticias: "${params.nombreComercial}" fue aprobado y ya es visible para todos los vecinos de Alberdi.`,
    ],
    cta: {
      label: 'Ver mi ficha pública',
      url: actionUrl,
    },
    fallbackUrl: actionUrl,
  });

  return { to: params.to, subject, text, html };
};

export const buildNegocioRechazadoEmail = (
  params: NegocioEmailParams & {
    motivo: string;
    tipo?: 'rechazado' | 'cancelado';
  },
): SendEmailPayload => {
  const displayName = saludo(params.nombre);
  const actionUrl = params.actionUrl?.trim() || `${getAppBaseUrl()}/dashboard`;
  const esCancelado = params.tipo === 'cancelado';

  const subject = esCancelado
    ? 'Tu negocio fue cancelado — Mi Alberdi'
    : 'Tu negocio fue rechazado — Mi Alberdi';
  const bodyParagraph = esCancelado
    ? `Hola ${displayName}, el alta de "${params.nombreComercial}" fue cancelada. Podés revisar los datos y volver a enviarlo cuando quieras.`
    : `Hola ${displayName}, no pudimos aprobar el alta de "${params.nombreComercial}" en este momento. Podés corregir los datos y volver a enviarlo.`;

  const text = [
    bodyParagraph,
    '',
    `Motivo: ${params.motivo}`,
    '',
    `Editar mi negocio: ${actionUrl}`,
  ].join('\n');

  const html = renderBaseEmailLayout({
    category: 'Negocio',
    previewText: `Actualización sobre "${params.nombreComercial}" en Mi Alberdi.`,
    title: 'Actualización sobre tu negocio',
    paragraphs: [bodyParagraph],
    highlightText: `Motivo: ${params.motivo}`,
    cta: {
      label: 'Editar mi negocio',
      url: actionUrl,
    },
    fallbackUrl: actionUrl,
  });

  return { to: params.to, subject, text, html };
};
