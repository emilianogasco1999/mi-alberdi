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
 */
import { NodemailerEmailService } from '../src/core/infrastructure/email/nodemailer-email.service.js';
import { buildVerificationEmail } from '../src/core/infrastructure/email/verification-email.template.js';
import { buildWelcomeEmail } from '../src/core/infrastructure/email/welcome-email.template.js';

type TemplateOption = 'verification' | 'welcome' | 'all';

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
};

main().catch((err: unknown) => {
  console.error('Error al enviar correo de prueba:', err);
  process.exit(1);
});
