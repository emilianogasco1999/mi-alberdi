import type { SendEmailPayload } from '../../domain/ports/email.service.port.js';
import { renderBaseEmailLayout } from './base-email.layout.js';

export interface BuildPasswordResetEmailParams {
  to: string;
  nombre?: string | null;
  url: string;
  expiresInMinutes?: number;
}

const formatExpirationText = (expiresInMinutes?: number): string => {
  const minutes = expiresInMinutes && expiresInMinutes > 0 ? expiresInMinutes : 60;
  if (minutes % 60 === 0) {
    const hours = minutes / 60;
    return hours === 1 ? '1 hora' : `${hours} horas`;
  }
  return `${minutes} minutos`;
};

export const buildPasswordResetEmail = (
  params: BuildPasswordResetEmailParams,
): SendEmailPayload => {
  const displayName = params.nombre?.trim() || 'vecino/a';
  const expirationText = formatExpirationText(params.expiresInMinutes);

  const subject = 'Restablecé tu contraseña — Mi Alberdi';
  const text = [
    `Hola ${displayName},`,
    '',
    'Recibimos una solicitud para cambiar la contraseña de tu cuenta en Mi Alberdi.',
    `Para elegir una nueva contraseña, ingresá al siguiente enlace (es de un solo uso y vence en ${expirationText}):`,
    params.url,
    '',
    'Si no pediste este cambio, podés ignorar este correo de forma segura.',
    '¿Necesitás ayuda? Escribinos a soporte@mialberdi.com o por WhatsApp al +54 9 3865 00-0000.',
  ].join('\n');

  const html = renderBaseEmailLayout({
    category: 'Contraseña',
    previewText: 'Elegí una nueva contraseña para tu cuenta en Mi Alberdi.',
    title: 'Restablecé tu contraseña',
    paragraphs: [
      `Hola ${displayName}, recibimos una solicitud para cambiar la contraseña de tu cuenta. Hacé clic en el botón para elegir una nueva.`,
    ],
    highlightText: `Este enlace es de un solo uso y vence en ${expirationText}. Si no pediste este cambio, ignorá este correo.`,
    cta: {
      label: 'Elegir nueva contraseña',
      url: params.url,
    },
    fallbackUrl: params.url,
  });

  return {
    to: params.to,
    subject,
    html,
    text,
  };
};
