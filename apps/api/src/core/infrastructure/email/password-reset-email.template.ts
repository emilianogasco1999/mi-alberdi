import type { SendEmailPayload } from '../../domain/ports/email.service.port.js';
import { renderBaseEmailLayout } from './base-email.layout.js';

export interface BuildPasswordResetEmailParams {
  to: string;
  nombre?: string | null;
  url: string;
  expiresInMinutes?: number;
  isGoogleOnly?: boolean;
  loginUrl?: string;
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

  if (params.isGoogleOnly) {
    const loginUrl = params.loginUrl || 'http://localhost:3000/login';
    const subject = 'Tu cuenta usa Google — Acceso a Mi Alberdi';
    const text = [
      `Hola ${displayName},`,
      '',
      'Tu cuenta en Mi Alberdi fue creada con Google y no tiene una contraseña asignada.',
      `Podés ingresar directamente con "Continuar con Google" desde: ${loginUrl}`,
      '',
      `Si preferís crear una contraseña para ingresar también con tu correo, podés usar este enlace (de un solo uso, vence en ${expirationText}):`,
      params.url,
      '',
      'Si no pediste este cambio, podés ignorar este correo de forma segura.',
      '¿Necesitás ayuda? Escribinos a soporte@mialberdi.com o por WhatsApp al +54 9 3865 00-0000.',
    ].join('\n');

    const html = renderBaseEmailLayout({
      category: 'Contraseña',
      previewText: 'Iniciaste sesión con Google: ingresá directo o creá una contraseña.',
      title: 'Tu cuenta usa Google',
      paragraphs: [
        `Hola ${displayName}, tu cuenta en Mi Alberdi fue creada con Google y no tiene una contraseña asignada. Probá ingresando directamente con el botón "Continuar con Google".`,
        `Si de todas formas querés asignar una contraseña para ingresar también con correo y clave, podés usar el enlace de abajo (es de un solo uso y vence en ${expirationText}).`,
      ],
      highlightText:
        'Si no pediste este cambio, ignorá este correo. Tu acceso con Google sigue funcionando normalmente.',
      cta: {
        label: 'Ingresar con Google',
        url: loginUrl,
      },
      fallbackUrl: params.url,
    });

    return {
      to: params.to,
      subject,
      html,
      text,
    };
  }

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
