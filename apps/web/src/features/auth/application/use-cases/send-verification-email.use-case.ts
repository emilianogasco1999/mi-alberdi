import type { IAuthRepository } from '../../domain/repositories/auth.repository.interface';

export class SendVerificationEmailUseCase {
  constructor(private readonly authRepository: IAuthRepository) {}

  async execute(email: string, callbackURL?: string): Promise<void> {
    await this.authRepository.sendVerificationEmail(email.trim(), callbackURL);
  }
}
