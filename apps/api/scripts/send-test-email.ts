import { NodemailerEmailService } from '../src/core/infrastructure/email/nodemailer-email.service.js';
import { buildVerificationEmail } from '../src/core/infrastructure/email/verification-email.template.js';

const main = async (): Promise<void> => {
  const to = process.argv[2] || process.env.TEST_EMAIL_TO || 'emigasco@gmail.com';

  const emailService = new NodemailerEmailService();
  const payload = buildVerificationEmail({
    to,
    nombre: 'Emiliano',
    url: 'http://localhost:3000/verificar-email?token=prueba-sub-be-11-1',
  });

  await emailService.sendEmail(payload);
  console.log(`Correo de prueba procesado para ${to}`);
};

main().catch((err: unknown) => {
  console.error('Error al enviar correo de prueba:', err);
  process.exit(1);
});
