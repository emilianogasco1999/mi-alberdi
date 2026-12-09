import nodemailer, { type Transporter } from 'nodemailer';
import { envs } from '@config/environment.js';
import type {
  IEmailService,
  SendEmailPayload,
} from '../../domain/ports/email.service.port.js';

export class NodemailerEmailService implements IEmailService {
  private transporter: Transporter | null = null;

  private isConfigured(): boolean {
    return Boolean(envs.SMTP_USER.trim() && envs.SMTP_PASS.trim());
  }

  private getTransporter(): Transporter {
    if (!this.transporter) {
      this.transporter = nodemailer.createTransport({
        host: envs.SMTP_HOST,
        port: envs.SMTP_PORT,
        secure: envs.SMTP_SECURE,
        auth: {
          user: envs.SMTP_USER,
          pass: envs.SMTP_PASS,
        },
      });
    }
    return this.transporter;
  }

  async sendEmail(payload: SendEmailPayload): Promise<void> {
    if (!this.isConfigured()) {
      if (envs.NODE_ENV !== 'test') {
        console.warn(
          `[EmailService] SMTP_USER/SMTP_PASS no configurados. Correo simulado para ${payload.to}: ${payload.subject}`,
        );
      }
      return;
    }

    await this.getTransporter().sendMail({
      from: envs.SMTP_FROM,
      to: payload.to,
      subject: payload.subject,
      text: payload.text,
      html: payload.html,
    });
  }
}
