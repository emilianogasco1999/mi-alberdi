import type { LoginInput, RegistroVecinoInput } from '@mi-alberdi/shared';
import type { User } from '../entities/user.entity';

export interface AuthSession {
  user: User;
}

export interface IAuthRepository {
  login(credentials: LoginInput): Promise<AuthSession>;
  register(input: RegistroVecinoInput): Promise<AuthSession>;
  logout(): Promise<void>;
  getMe(): Promise<User>;
}
