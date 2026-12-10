export interface EmailCtaOptions {
  label: string;
  url: string;
}

export interface BaseEmailLayoutOptions {
  /** Etiqueta de categoría en el extremo derecho del header (ej: "Cuenta", "Negocio", "Admin"). */
  category?: string;
  /** Texto oculto de vista previa en clientes de correo. */
  previewText?: string;
  /** Título principal del correo. */
  title: string;
  /** Párrafos del cuerpo (texto plano escapado automáticamente). */
  paragraphs?: string[];
  /** Bloque HTML personalizado opcional dentro del cuerpo (ya sanitizado por el caller). */
  bodyHtml?: string;
  /** Caja destacada opcional (ej: advertencia de expiración o resumen). */
  highlightText?: string;
  /** Botón de acción principal (CTA). */
  cta?: EmailCtaOptions;
  /** URL de respaldo visible debajo del botón por si el cliente bloquea el CTA. */
  fallbackUrl?: string;
  /** Año para el copyright del footer (por defecto año actual). */
  year?: number;
}

export const escapeHtml = (value: string): string =>
  value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');

export const renderBaseEmailLayout = (options: BaseEmailLayoutOptions): string => {
  const category = escapeHtml(options.category?.trim() || 'Cuenta');
  const title = escapeHtml(options.title);
  const previewText = options.previewText ? escapeHtml(options.previewText) : title;
  const year = options.year ?? new Date().getFullYear();

  const paragraphsHtml = (options.paragraphs ?? [])
    .map(
      (paragraph) =>
        `<p style="margin:0 0 16px;font-family:'Poppins','Segoe UI',Roboto,Arial,Helvetica,sans-serif;font-size:14px;font-weight:400;line-height:1.55;color:#1e293b;">${escapeHtml(paragraph)}</p>`,
    )
    .join('\n');

  const highlightHtml = options.highlightText
    ? `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:0 0 20px;">
        <tr>
          <td style="background-color:#faf6ee;border:1px solid #ebd3b2;border-radius:12px;padding:16px 18px;font-family:'Poppins','Segoe UI',Roboto,Arial,Helvetica,sans-serif;font-size:13px;font-weight:500;line-height:1.45;color:#362b1f;">
            ${escapeHtml(options.highlightText)}
          </td>
        </tr>
      </table>`
    : '';

  const ctaHtml = options.cta
    ? `<table role="presentation" cellspacing="0" cellpadding="0" class="email-cta-wrap" style="margin:4px 0 0;">
        <tr>
          <td align="center" bgcolor="#114b33" style="border-radius:9999px;">
            <a href="${escapeHtml(options.cta.url)}" target="_blank" rel="noopener noreferrer" class="email-cta-btn" style="display:inline-block;padding:13px 28px;font-family:'Poppins','Segoe UI',Roboto,Arial,Helvetica,sans-serif;font-size:14px;font-weight:600;line-height:1.2;color:#ffffff;text-decoration:none;border-radius:9999px;background-color:#114b33;">
              ${escapeHtml(options.cta.label)}
            </a>
          </td>
        </tr>
      </table>`
    : '';

  const fallbackHtml = options.fallbackUrl
    ? `<p style="margin:20px 0 4px;font-family:'Poppins','Segoe UI',Roboto,Arial,Helvetica,sans-serif;font-size:12px;line-height:1.4;color:#64748b;">
        Si el botón no funciona, copiá y pegá este enlace en tu navegador:
      </p>
      <p style="margin:0;font-family:'Poppins','Segoe UI',Roboto,Arial,Helvetica,sans-serif;font-size:12px;line-height:1.4;word-break:break-all;color:#114b33;">
        ${escapeHtml(options.fallbackUrl)}
      </p>`
    : '';

  return `<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta http-equiv="X-UA-Compatible" content="IE=edge" />
    <title>${title}</title>
    <style>
      @import url('https://fonts.googleapis.com/css2?family=Oswald:wght@700&family=Poppins:wght@400;500;600&display=swap');
      @media only screen and (max-width: 620px) {
        .email-outer {
          padding: 12px !important;
        }
        .email-card {
          border-radius: 18px !important;
        }
        .email-header,
        .email-body,
        .email-footer {
          padding-left: 20px !important;
          padding-right: 20px !important;
        }
        .email-title {
          font-size: 24px !important;
        }
        .email-cta-wrap,
        .email-cta-wrap td,
        .email-cta-btn {
          width: 100% !important;
          display: block !important;
          box-sizing: border-box !important;
          text-align: center !important;
        }
      }
    </style>
  </head>
  <body style="margin:0;padding:0;background-color:#f1f5f9;-webkit-font-smoothing:antialiased;">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;">
      ${previewText}
    </div>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" bgcolor="#f1f5f9">
      <tr>
        <td align="center" class="email-outer" style="padding:24px 16px;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" class="email-card" style="max-width:600px;width:100%;background-color:#ffffff;border:1px solid #e2e8f0;border-radius:18px;overflow:hidden;">
            <tr>
              <td class="email-header" bgcolor="#114b33" style="background-color:#114b33;padding:20px 32px;">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                  <tr>
                    <td align="left" valign="middle">
                      <table role="presentation" cellspacing="0" cellpadding="0">
                        <tr>
                          <td valign="middle" style="padding-right:10px;">
                            <img src="cid:logo-mialberdi" alt="Mi Alberdi" width="32" height="32" style="display:block;width:32px;height:32px;border:0;border-radius:6px;background-color:#f2e5c9;" />
                          </td>
                          <td valign="middle" style="font-family:'Oswald','Trebuchet MS',Arial,Helvetica,sans-serif;font-size:22px;font-weight:700;line-height:1.2;color:#f2e5c9;letter-spacing:0.2px;">
                            Mi Alberdi
                          </td>
                        </tr>
                      </table>
                    </td>
                    <td align="right" valign="middle" style="font-family:'Poppins','Segoe UI',Roboto,Arial,Helvetica,sans-serif;font-size:11px;font-weight:600;line-height:1.2;color:rgba(255,255,255,0.85);">
                      ${category}
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
            <tr>
              <td class="email-body" style="background-color:#ffffff;padding:28px 32px;">
                <h1 class="email-title" style="margin:0 0 16px;font-family:'Oswald','Trebuchet MS',Arial,Helvetica,sans-serif;font-size:26px;font-weight:700;line-height:1.2;color:#0f172a;">
                  ${title}
                </h1>
                ${paragraphsHtml}
                ${options.bodyHtml ?? ''}
                ${highlightHtml}
                ${ctaHtml}
                ${fallbackHtml}
              </td>
            </tr>
            <tr>
              <td class="email-footer" bgcolor="#f8fafc" style="background-color:#f8fafc;border-top:1px solid #e2e8f0;padding:18px 32px;">
                <p style="margin:0 0 8px;font-family:'Poppins',Arial,Helvetica,sans-serif;font-size:12px;font-weight:400;line-height:1.4;color:#64748b;">
                  ¿Necesitás ayuda? Escribinos a <a href="mailto:soporte@mialberdi.com" style="color:#64748b;text-decoration:underline;">soporte@mialberdi.com</a> o por WhatsApp al +54 9 3865 00-0000.
                </p>
                <p style="margin:0;font-family:'Poppins',Arial,Helvetica,sans-serif;font-size:11px;font-weight:400;line-height:1.4;color:#94a3b8;">
                  © ${year} Mi Alberdi · Juan Bautista Alberdi, Tucumán
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`.trim();
};
