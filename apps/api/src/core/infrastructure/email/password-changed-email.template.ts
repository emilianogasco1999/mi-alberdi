import type { SendEmailPayload } from '../../domain/ports/email.service.port.js';
import { renderBaseEmailLayout } from './base-email.layout.js';

export interface BuildPasswordChangedEmailParams {
  to: string;
  nombre?: string | null;
  profileUrl?: string;
}

export const buildPasswordChangedEmail = (
  params: BuildPasswordChangedEmailParams,
): SendEmailPayload => {
  const displayName = params.nombre?.trim() || 'vecino/a';
  const profileUrl = params.profileUrl?.trim() || 'http://localhost:3000/perfil';

  const subject = 'Tu contraseña fue actualizada — Mi Alberdi';
  const text = [
    `Hola ${displayName},`,
    '',
    'Te confirmamos que la contraseña de tu cuenta en Mi Alberdi se cambió correctamente.',
    '¿No reconocés este cambio? Contactá de inmediato a nuestro equipo de soporte.',
    '',
    `Ir a Mi Perfil: ${profileUrl}`,
    '¿Necesitás ayuda? Escribinos a soporte@mialberdi.com o por WhatsApp al +54 9 3865 00-0000.',
  ].join('\n');

  const html = renderBaseEmailLayout({
    category: 'Contraseña',
    previewText: 'Tu contraseña en Mi Alberdi fue actualizada correctamente.',
    title: 'Tu contraseña fue actualizada',
    paragraphs: [
      `Hola ${displayName}, te confirmamos que la contraseña de tu cuenta en Mi Alberdi se cambió correctamente.`,
    ],
    highlightText:
      '¿No reconocés este cambio? Contactá de inmediato a nuestro equipo de soporte.',
    cta: {
      label: 'Ir a Mi Perfil',
      url: profileUrl,
    },
    fallbackUrl: profileUrl,
  });

  return {
    to: params.to,
    subject,
    html,
    text,
  };
};
