import type { SendEmailPayload } from '../../domain/ports/email.service.port.js';

const escapeHtml = (value: string): string =>
  value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');

export const buildVerificationEmail = (params: {
  to: string;
  nombre?: string | null;
  url: string;
}): SendEmailPayload => {
  const safeName = escapeHtml(params.nombre?.trim() || 'vecino/a');
  const safeUrl = escapeHtml(params.url);

  const subject = 'Verificá tu correo electrónico — Mi Alberdi';
  const text = [
    `Hola ${params.nombre?.trim() || 'vecino/a'},`,
    '',
    'Gracias por registrarte en Mi Alberdi.',
    'Para activar tu cuenta y confirmar tu correo electrónico, ingresá al siguiente enlace (expira en 1 hora y es de un solo uso):',
    params.url,
    '',
    'Si no creaste esta cuenta, podés ignorar este mensaje.',
  ].join('\n');

  const html = `
<!DOCTYPE html>
<html lang="es">
  <body style="margin:0;padding:24px;background-color:#f4f4f5;font-family:Arial,Helvetica,sans-serif;color:#18181b;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:12px;padding:32px;border:1px solid #e4e4e7;">
      <tr>
        <td>
          <h1 style="margin:0 0 16px;font-size:22px;color:#0f172a;">Confirmá tu correo en Mi Alberdi</h1>
          <p style="margin:0 0 16px;font-size:15px;line-height:1.6;">
            Hola <strong>${safeName}</strong>, gracias por registrarte en la plataforma de Juan Bautista Alberdi.
          </p>
          <p style="margin:0 0 24px;font-size:15px;line-height:1.6;">
            Hacé clic en el siguiente botón para verificar tu correo electrónico. Este enlace es de un solo uso y expira en 1 hora.
          </p>
          <p style="margin:0 0 24px;">
            <a href="${safeUrl}" style="display:inline-block;background-color:#0f766e;color:#ffffff;text-decoration:none;font-weight:bold;padding:12px 24px;border-radius:8px;font-size:15px;">
              Verificar mi correo
            </a>
          </p>
          <p style="margin:0 0 8px;font-size:13px;color:#52525b;">
            Si el botón no funciona, copiá y pegá este enlace en tu navegador:
          </p>
          <p style="margin:0 0 24px;font-size:12px;word-break:break-all;color:#0f766e;">
            ${safeUrl}
          </p>
          <hr style="border:none;border-top:1px solid #e4e4e7;margin:24px 0;" />
          <p style="margin:0;font-size:12px;color:#71717a;">
            Si no solicitaste este registro, podés ignorar este correo de forma segura.
          </p>
        </td>
      </tr>
    </table>
  </body>
</html>`.trim();

  return {
    to: params.to,
    subject,
    html,
    text,
  };
};
