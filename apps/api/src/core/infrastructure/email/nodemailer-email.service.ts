import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import nodemailer, { type Transporter } from 'nodemailer';
import { envs } from '@config/environment.js';
import type {
  IEmailService,
  SendEmailPayload,
} from '../../domain/ports/email.service.port.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const resolveEmailLogoPath = (): string | null => {
  const candidates = [
    path.resolve(__dirname, 'assets/logo.png'),
    path.resolve(process.cwd(), 'src/core/infrastructure/email/assets/logo.png'),
  ];
  return candidates.find((candidate) => fs.existsSync(candidate)) ?? null;
};

export interface NodemailerConfig {
  host: string;
  port: number;
  secure: boolean;
  user: string;
  pass: string;
  from: string;
}

const LOCAL_SMTP_HOSTS = new Set(['localhost', '127.0.0.1', 'mailpit']);

export class NodemailerEmailService implements IEmailService {
  private transporter: Transporter | null = null;
  private readonly config: NodemailerConfig;

  constructor(config?: Partial<NodemailerConfig>, transporter?: Transporter) {
    this.config = {
      host: config?.host ?? envs.SMTP_HOST,
      port: config?.port ?? envs.SMTP_PORT,
      secure: config?.secure ?? envs.SMTP_SECURE,
      user: config?.user ?? envs.SMTP_USER,
      pass: config?.pass ?? envs.SMTP_PASS,
      from: config?.from ?? envs.SMTP_FROM,
    };
    if (transporter) {
      this.transporter = transporter;
    }
  }

  private hasCredentials(): boolean {
    return Boolean(this.config.user.trim() && this.config.pass.trim());
  }

  private isLocalRelay(): boolean {
    const normalizedHost = this.config.host.trim().toLowerCase();
    return Boolean(
      normalizedHost &&
        (LOCAL_SMTP_HOSTS.has(normalizedHost) || this.config.port === 1025),
    );
  }

  private isConfigured(): boolean {
    return Boolean(
      this.config.host.trim() && (this.hasCredentials() || this.isLocalRelay()),
    );
  }

  private getTransporter(): Transporter {
    if (!this.transporter) {
      this.transporter = nodemailer.createTransport({
        host: this.config.host,
        port: this.config.port,
        secure: this.config.secure,
        ...(this.hasCredentials()
          ? {
              auth: {
                user: this.config.user,
                pass: this.config.pass,
              },
            }
          : {}),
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

    const logoPath = payload.html.includes('cid:logo-mialberdi')
      ? resolveEmailLogoPath()
      : null;

    await this.getTransporter().sendMail({
      from: this.config.from,
      to: payload.to,
      subject: payload.subject,
      text: payload.text,
      html: payload.html,
      ...(logoPath
        ? {
            attachments: [
              {
                filename: 'logo.png',
                path: logoPath,
                cid: 'logo-mialberdi',
              },
            ],
          }
        : {}),
    });
  }
}
