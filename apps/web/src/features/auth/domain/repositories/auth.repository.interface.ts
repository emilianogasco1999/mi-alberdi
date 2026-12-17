import type { LoginInput, RegistroVecinoInput } from '@mi-alberdi/shared';
import type { User } from '../entities/user.entity';

export interface AuthSession {
  user: User;
  emailVerified: boolean;
}

export interface IAuthRepository {
  login(credentials: LoginInput): Promise<AuthSession>;
  register(input: RegistroVecinoInput): Promise<AuthSession>;
  logout(): Promise<void>;
  getMe(): Promise<User>;
  sendVerificationEmail(email: string, callbackURL?: string): Promise<void>;
  requestPasswordReset(email: string, redirectTo: string): Promise<void>;
  resetPassword(token: string, newPassword: string): Promise<void>;
}
