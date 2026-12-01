import type { RegistroVecinoInput } from '@mi-alberdi/shared';
import type {
  AuthSession,
  IAuthRepository,
} from '../../domain/repositories/auth.repository.interface';

export class RegisterUseCase {
  constructor(private readonly authRepository: IAuthRepository) {}

  async execute(input: RegistroVecinoInput): Promise<AuthSession> {
    return this.authRepository.register({
      ...input,
      name: input.name.trim(),
      email: input.email.trim().toLowerCase(),
    });
  }
}
