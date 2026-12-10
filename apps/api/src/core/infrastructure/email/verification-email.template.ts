import type { SendEmailPayload } from '../../domain/ports/email.service.port.js';
import { renderBaseEmailLayout } from './base-email.layout.js';

export const buildVerificationEmail = (params: {
  to: string;
  nombre?: string | null;
  url: string;
}): SendEmailPayload => {
  const displayName = params.nombre?.trim() || 'vecino/a';

  const subject = 'Confirmá tu dirección de email — Mi Alberdi';
  const text = [
    `Hola ${displayName},`,
    '',
    'Gracias por registrarte en Mi Alberdi.',
    'Para activar tu cuenta y confirmar tu correo electrónico, ingresá al siguiente enlace (expira en 1 hora y es de un solo uso):',
    params.url,
    '',
    'Si no creaste esta cuenta, podés ignorar este mensaje.',
  ].join('\n');

  const html = renderBaseEmailLayout({
    category: 'Cuenta',
    previewText: 'Confirmá tu dirección de email para activar tu cuenta en Mi Alberdi.',
    title: 'Confirmá tu dirección de email',
    paragraphs: [
      `Hola ${displayName}, gracias por registrarte en Mi Alberdi. Hacé clic en el botón para verificar tu correo y activar tu cuenta.`,
    ],
    highlightText:
      'Este enlace es de un solo uso y vence en 1 hora. Si no creaste esta cuenta, podés ignorar este correo de forma segura.',
    cta: {
      label: 'Verificar mi email',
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
