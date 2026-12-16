import type { IAuthRepository } from '../../domain/repositories/auth.repository.interface';

export class ResetPasswordUseCase {
  constructor(private readonly authRepository: IAuthRepository) {}

  async execute(token: string, newPassword: string): Promise<void> {
    return this.authRepository.resetPassword(token, newPassword);
  }
}
