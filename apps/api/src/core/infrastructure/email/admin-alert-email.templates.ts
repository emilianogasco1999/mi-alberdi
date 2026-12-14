import type { SendEmailPayload } from '../../domain/ports/email.service.port.js';
import { renderBaseEmailLayout } from './base-email.layout.js';

const getDefaultAdminPanelUrl = (): string =>
  `${process.env.CORS_ORIGIN || 'http://localhost:3000'}/admin`;

export interface BuildAdminNuevoNegocioEmailParams {
  to: string;
  nombreComercial: string;
  propietarioNombre?: string | null;
  panelUrl?: string;
}

export const buildAdminNuevoNegocioEmail = (
  params: BuildAdminNuevoNegocioEmailParams,
): SendEmailPayload => {
  const panelUrl = params.panelUrl?.trim() || getDefaultAdminPanelUrl();
  const titular = params.propietarioNombre?.trim()
    ? ` (titular: ${params.propietarioNombre.trim()})`
    : '';

  const subject = `Nuevo negocio pendiente de revisión: ${params.nombreComercial} — Mi Alberdi`;
  const text = [
    `Se registró un nuevo negocio en Mi Alberdi: "${params.nombreComercial}"${titular}.`,
    'Estado: Pendiente de revisión.',
    '',
    `Revisar en el panel: ${panelUrl}`,
  ].join('\n');

  const html = renderBaseEmailLayout({
    category: 'Admin',
    previewText: `Nuevo negocio "${params.nombreComercial}" pendiente de revisión.`,
    title: 'Nuevo negocio registrado',
    paragraphs: [
      `Se registró un nuevo negocio en Mi Alberdi: "${params.nombreComercial}"${titular}.`,
    ],
    highlightText:
      'Estado: Pendiente de revisión. Ingresá al panel de administración para aprobarlo o rechazarlo.',
    cta: {
      label: 'Revisar en el panel',
      url: panelUrl,
    },
    fallbackUrl: panelUrl,
  });

  return { to: params.to, subject, text, html };
};

export interface BuildAdminNuevoUsuarioEmailParams {
  to: string;
  nombreUsuario?: string | null;
  emailUsuario: string;
  rol?: string | null;
  origen?: string;
  panelUrl?: string;
}

export const buildAdminNuevoUsuarioEmail = (
  params: BuildAdminNuevoUsuarioEmailParams,
): SendEmailPayload => {
  const panelUrl = params.panelUrl?.trim() || getDefaultAdminPanelUrl();
  const displayName = params.nombreUsuario?.trim() || 'Sin nombre';
  const rol = params.rol?.trim() || 'vecino';
  const origen = params.origen?.trim() || 'Registro en plataforma';

  const subject = `Nuevo usuario registrado: ${displayName} — Mi Alberdi`;
  const text = [
    `Se registró un nuevo usuario en Mi Alberdi: ${displayName} (${params.emailUsuario}).`,
    `Rol asignado: ${rol} · Origen: ${origen}.`,
    '',
    `Ir al panel de admin: ${panelUrl}`,
  ].join('\n');

  const html = renderBaseEmailLayout({
    category: 'Admin',
    previewText: `Nuevo usuario registrado: ${displayName} (${params.emailUsuario}).`,
    title: 'Nuevo usuario registrado',
    paragraphs: [
      `Se registró un nuevo usuario en Mi Alberdi: ${displayName} (${params.emailUsuario}).`,
    ],
    highlightText: `Rol asignado: ${rol} · Origen: ${origen}.`,
    cta: {
      label: 'Ir al panel de admin',
      url: panelUrl,
    },
    fallbackUrl: panelUrl,
  });

  return { to: params.to, subject, text, html };
};
