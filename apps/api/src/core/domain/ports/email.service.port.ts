export interface SendEmailPayload {
  to: string;
  subject: string;
  html: string;
  text: string;
}

export interface IEmailService {
  sendEmail(payload: SendEmailPayload): Promise<void>;
}
