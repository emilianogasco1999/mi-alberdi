import type { SendEmailPayload } from '../../domain/ports/email.service.port.js';
import { renderBaseEmailLayout } from './base-email.layout.js';

export interface BuildWelcomeEmailParams {
  to: string;
  nombre?: string | null;
  exploreUrl?: string;
}

export const buildWelcomeEmail = (params: BuildWelcomeEmailParams): SendEmailPayload => {
  const displayName = params.nombre?.trim() || 'vecino/a';
  const exploreUrl = params.exploreUrl?.trim() || 'http://localhost:3000';

  const subject = '¡Bienvenido a Mi Alberdi! — Tu cuenta ya está activa';
  const text = [
    `Hola ${displayName},`,
    '',
    '¡Bienvenido a Mi Alberdi!',
    'Tu cuenta ya está activa. Ahora podés explorar comercios, profesionales y promociones de Juan Bautista Alberdi o publicar tu propio negocio.',
    '',
    'Próximos pasos:',
    '- Explorá comercios y promociones locales en Mi Alberdi.',
    '- Guardá tus lugares favoritos y contactá por WhatsApp.',
    '- Si sos comerciante o profesional, publicá tu propio negocio.',
    '',
    `Ingresá ahora: ${exploreUrl}`,
  ].join('\n');

  const html = renderBaseEmailLayout({
    category: 'Cuenta',
    previewText:
      'Tu cuenta ya está activa. Descubrí comercios, profesionales y promociones en Mi Alberdi.',
    title: '¡Bienvenido a Mi Alberdi!',
    paragraphs: [
      `Hola ${displayName}, tu cuenta ya está activa. Ahora podés explorar comercios, profesionales y promociones de Juan Bautista Alberdi o publicar tu propio negocio.`,
    ],
    highlightText:
      'Próximos pasos: explorá comercios y promociones cerca tuyo, guardá tus favoritos o publicá tu propio negocio en la plataforma.',
    cta: {
      label: 'Explorar Mi Alberdi',
      url: exploreUrl,
    },
    fallbackUrl: exploreUrl,
  });

  return {
    to: params.to,
    subject,
    html,
    text,
  };
};
