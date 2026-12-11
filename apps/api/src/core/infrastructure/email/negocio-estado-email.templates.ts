import type { SendEmailPayload } from '../../domain/ports/email.service.port.js';
import { escapeHtml } from './escape-html.js';

export interface NegocioEmailParams {
  to: string;
  nombre?: string | null;
  nombreComercial: string;
}

interface Contenido {
  subject: string;
  titulo: string;
  /** Plain-text paragraphs; they are escaped when rendered into HTML. */
  parrafos: string[];
}

const saludo = (nombre?: string | null): string => nombre?.trim() || 'vecino/a';

const render = (params: NegocioEmailParams, contenido: Contenido): SendEmailPayload => {
  const text = [`Hola ${saludo(params.nombre)},`, '', ...contenido.parrafos.flatMap((p) => [p, '']), 'Equipo de Mi Alberdi']
    .join('\n')
    .trim();

  const parrafosHtml = contenido.parrafos
    .map((p) => `<p style="margin:0 0 16px;font-size:15px;line-height:1.6;">${escapeHtml(p)}</p>`)
    .join('\n          ');

  const html = `
<!DOCTYPE html>
<html lang="es">
  <body style="margin:0;padding:24px;background-color:#f4f4f5;font-family:Arial,Helvetica,sans-serif;color:#18181b;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:12px;padding:32px;border:1px solid #e4e4e7;">
      <tr>
        <td>
          <h1 style="margin:0 0 16px;font-size:22px;color:#0f172a;">${escapeHtml(contenido.titulo)}</h1>
          <p style="margin:0 0 16px;font-size:15px;line-height:1.6;">Hola <strong>${escapeHtml(saludo(params.nombre))}</strong>,</p>
          ${parrafosHtml}
          <hr style="border:none;border-top:1px solid #e4e4e7;margin:24px 0;" />
          <p style="margin:0;font-size:12px;color:#71717a;">Equipo de Mi Alberdi</p>
        </td>
      </tr>
    </table>
  </body>
</html>`.trim();

  return { to: params.to, subject: contenido.subject, text, html };
};

export const buildNegocioCreadoEmail = (params: NegocioEmailParams): SendEmailPayload =>
  render(params, {
    subject: '¡Felicitaciones, creaste tu negocio en Mi Alberdi!',
    titulo: '¡Felicitaciones por crear tu negocio!',
    parrafos: [
      `Tu negocio "${params.nombreComercial}" se creó correctamente.`,
      'Queda en revisión: nuestro equipo lo va a revisar antes de publicarlo. Te avisaremos por este medio cuando esté aprobado.',
      'Mientras tanto podés ver su estado desde tu panel.',
    ],
  });

export const buildNegocioAprobadoEmail = (params: NegocioEmailParams): SendEmailPayload =>
  render(params, {
    subject: 'Tu negocio fue aprobado — Mi Alberdi',
    titulo: '¡Tu negocio ya está publicado!',
    parrafos: [
      `Tu negocio "${params.nombreComercial}" fue aprobado y ya aparece en las búsquedas y en su ficha pública.`,
    ],
  });

export const buildNegocioRechazadoEmail = (
  params: NegocioEmailParams & { motivo: string },
): SendEmailPayload =>
  render(params, {
    subject: 'Tu negocio fue rechazado — Mi Alberdi',
    titulo: 'Tu negocio no fue aprobado',
    parrafos: [
      `Revisamos tu negocio "${params.nombreComercial}" y no pudimos aprobarlo.`,
      `Motivo: ${params.motivo}`,
      'Podés corregir los datos desde tu panel: al guardar los cambios vuelve a quedar en revisión.',
    ],
  });
