import type {
  IEmailService,
  SendEmailPayload,
} from '../../domain/ports/email.service.port.js';

export class InMemoryEmailService implements IEmailService {
  public readonly sentEmails: SendEmailPayload[] = [];

  async sendEmail(payload: SendEmailPayload): Promise<void> {
    this.sentEmails.push(payload);
  }

  clear(): void {
    this.sentEmails.length = 0;
  }
}
