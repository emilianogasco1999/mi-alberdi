/**
 * Script manual para enviar correos de prueba usando NodemailerEmailService (.env).
 *
 * Uso:
 *   pnpm --filter @mi-alberdi/api exec tsx scripts/send-test-email.ts [destinatario] [template] [nombre]
 *
 * Ejemplos:
 *   pnpm --filter @mi-alberdi/api exec tsx scripts/send-test-email.ts
 *   pnpm --filter @mi-alberdi/api exec tsx scripts/send-test-email.ts tu-email@gmail.com all "Emiliano"
 *   pnpm --filter @mi-alberdi/api exec tsx scripts/send-test-email.ts tu-email@gmail.com verification
 *   pnpm --filter @mi-alberdi/api exec tsx scripts/send-test-email.ts tu-email@gmail.com welcome
 *   pnpm --filter @mi-alberdi/api exec tsx scripts/send-test-email.ts tu-email@gmail.com reset
 *   pnpm --filter @mi-alberdi/api exec tsx scripts/send-test-email.ts tu-email@gmail.com password-changed
 *   pnpm --filter @mi-alberdi/api exec tsx scripts/send-test-email.ts tu-email@gmail.com business-created
 *   pnpm --filter @mi-alberdi/api exec tsx scripts/send-test-email.ts tu-email@gmail.com business-approved
 *   pnpm --filter @mi-alberdi/api exec tsx scripts/send-test-email.ts tu-email@gmail.com business-rejected
 *   pnpm --filter @mi-alberdi/api exec tsx scripts/send-test-email.ts tu-email@gmail.com verification-request
 *   pnpm --filter @mi-alberdi/api exec tsx scripts/send-test-email.ts tu-email@gmail.com admin-new-business
 *   pnpm --filter @mi-alberdi/api exec tsx scripts/send-test-email.ts tu-email@gmail.com admin-new-user
 */
import { NodemailerEmailService } from '../src/core/infrastructure/email/nodemailer-email.service.js';
import { buildVerificationEmail } from '../src/core/infrastructure/email/verification-email.template.js';
import { buildWelcomeEmail } from '../src/core/infrastructure/email/welcome-email.template.js';
import { buildPasswordResetEmail } from '../src/core/infrastructure/email/password-reset-email.template.js';
import { buildPasswordChangedEmail } from '../src/core/infrastructure/email/password-changed-email.template.js';
import {
  buildNegocioAprobadoEmail,
  buildNegocioCreadoEmail,
  buildNegocioRechazadoEmail,
} from '../src/core/infrastructure/email/negocio-estado-email.templates.js';
import { buildSolicitudVerificacionEmail } from '../src/core/infrastructure/email/verificacion-solicitud-email.template.js';
import {
  buildAdminNuevoNegocioEmail,
  buildAdminNuevoUsuarioEmail,
} from '../src/core/infrastructure/email/admin-alert-email.templates.js';

type TemplateOption =
  | 'verification'
  | 'welcome'
  | 'reset'
  | 'password-changed'
  | 'business-created'
  | 'business-approved'
  | 'business-rejected'
  | 'verification-request'
  | 'admin-new-business'
  | 'admin-new-user'
  | 'all';

const main = async (): Promise<void> => {
  const to = process.argv[2] || process.env.TEST_EMAIL_TO || 'emigasco@gmail.com';
  const template = (process.argv[3] as TemplateOption | undefined) || 'all';
  const nombre = process.argv[4] || 'Emiliano';

  const emailService = new NodemailerEmailService();

  if (template === 'verification' || template === 'all') {
    await emailService.sendEmail(
      buildVerificationEmail({
        to,
        nombre,
        url: 'http://localhost:3000/verificar-email?token=prueba-sub-be-11-2',
      }),
    );
    console.log(`Correo de verificación procesado para ${to}`);
  }

  if (template === 'welcome' || template === 'all') {
    await emailService.sendEmail(
      buildWelcomeEmail({
        to,
        nombre,
        exploreUrl: 'http://localhost:3000',
      }),
    );
    console.log(`Correo de bienvenida procesado para ${to}`);
  }

  if (template === 'reset' || template === 'all') {
    await emailService.sendEmail(
      buildPasswordResetEmail({
        to,
        nombre,
        url: 'http://localhost:3000/restablecer-contrasena?token=prueba-sub-be-11-3',
      }),
    );
    console.log(`Correo de restablecimiento de contraseña procesado para ${to}`);
  }

  if (template === 'password-changed' || template === 'all') {
    await emailService.sendEmail(
      buildPasswordChangedEmail({
        to,
        nombre,
        profileUrl: 'http://localhost:3000/perfil',
      }),
    );
    console.log(`Correo de contraseña actualizada procesado para ${to}`);
  }

  if (template === 'business-created' || template === 'all') {
    await emailService.sendEmail(
      buildNegocioCreadoEmail({
        to,
        nombre,
        nombreComercial: 'Phapatus Calzados',
      }),
    );
    console.log(`Correo de negocio creado procesado para ${to}`);
  }

  if (template === 'business-approved' || template === 'all') {
    await emailService.sendEmail(
      buildNegocioAprobadoEmail({
        to,
        nombre,
        nombreComercial: 'Phapatus Calzados',
      }),
    );
    console.log(`Correo de negocio aprobado procesado para ${to}`);
  }

  if (template === 'business-rejected' || template === 'all') {
    await emailService.sendEmail(
      buildNegocioRechazadoEmail({
        to,
        nombre,
        nombreComercial: 'Phapatus Calzados',
        motivo: 'Falta completar dirección válida y horarios de atención en Alberdi.',
      }),
    );
    console.log(`Correo de negocio rechazado procesado para ${to}`);
  }

  if (template === 'verification-request' || template === 'all') {
    await emailService.sendEmail(
      buildSolicitudVerificacionEmail({
        to,
        nombre,
        nombreComercial: 'Phapatus Calzados',
        estado: 'recibida',
      }),
    );
    console.log(`Correo de solicitud de verificación procesado para ${to}`);
  }

  if (template === 'admin-new-business' || template === 'all') {
    await emailService.sendEmail(
      buildAdminNuevoNegocioEmail({
        to,
        nombreComercial: 'Phapatus Calzados',
        propietarioNombre: nombre,
      }),
    );
    console.log(`Correo admin de nuevo negocio procesado para ${to}`);
  }

  if (template === 'admin-new-user' || template === 'all') {
    await emailService.sendEmail(
      buildAdminNuevoUsuarioEmail({
        to,
        nombreUsuario: nombre,
        emailUsuario: 'nuevo@mialberdi.com',
        rol: 'vecino',
        origen: 'Registro público',
      }),
    );
    console.log(`Correo admin de nuevo usuario procesado para ${to}`);
  }
};

main().catch((err: unknown) => {
  console.error('Error al enviar correo de prueba:', err);
  process.exit(1);
});
