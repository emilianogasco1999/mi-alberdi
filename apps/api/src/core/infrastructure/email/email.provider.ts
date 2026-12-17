import type { IEmailService } from '../../domain/ports/email.service.port.js';
import { NodemailerEmailService } from './nodemailer-email.service.js';

let currentEmailService: IEmailService = new NodemailerEmailService();

export const getEmailService = (): IEmailService => currentEmailService;

export const setEmailService = (service: IEmailService): void => {
  currentEmailService = service;
};

export const resetEmailService = (): void => {
  currentEmailService = new NodemailerEmailService();
};
