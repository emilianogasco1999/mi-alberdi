import type { IAuthRepository } from '../../domain/repositories/auth.repository.interface';

export class RequestPasswordResetUseCase {
  constructor(private readonly authRepository: IAuthRepository) {}

  async execute(email: string, redirectTo: string): Promise<void> {
    return this.authRepository.requestPasswordReset(email.trim().toLowerCase(), redirectTo);
  }
}
