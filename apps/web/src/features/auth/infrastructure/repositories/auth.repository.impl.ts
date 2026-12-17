import type {
  AuthUserDTO,
  LoginInput,
  RegistroVecinoInput,
  RolUsuario,
} from '@mi-alberdi/shared';
import { authClient } from '@/lib/auth-client';
import { User } from '../../domain/entities/user.entity';
import {
  AuthServiceError,
  EmailAlreadyRegisteredError,
  EmailNotVerifiedError,
  InvalidCredentialsError,
  InvalidResetTokenError,
  PasswordResetRateLimitError,
  VerificationRateLimitError,
} from '../../domain/errors/auth.errors';
import { buildVerificationCallbackUrl } from '../../domain/services/email-verification-state';
import type {
  AuthSession,
  IAuthRepository,
} from '../../domain/repositories/auth.repository.interface';

/** Usuario tal como lo devuelve Better Auth (incluye additionalFields). */
interface BetterAuthUser {
  id: string;
  name: string;
  email: string;
  emailVerified?: boolean;
  image?: string | null;
  role?: string | null;
  telefono?: string | null;
  puedeProbarPremium?: boolean | null;
  debeCambiarContrasena?: boolean | null;
}

const toAuthUserDTO = (raw: BetterAuthUser): AuthUserDTO => ({
  id: raw.id,
  nombre: raw.name,
  apellido: null,
  email: raw.email,
  telefono: raw.telefono ?? null,
  avatarUrl: raw.image ?? null,
  rol: (raw.role ?? 'vecino') as RolUsuario,
  puedeProbarPremium: raw.puedeProbarPremium ?? true,
  debeCambiarContrasena: Boolean(raw.debeCambiarContrasena),
});

const INVALID_CREDENTIALS_STATUSES = new Set([400, 401]);
const EMAIL_TAKEN_STATUSES = new Set([409, 422]);

/**
 * Repositorio de autenticación sobre Better Auth (authClient -> /api/auth/*).
 * La sesión viaja en la cookie HttpOnly que emite el servidor.
 */
export class AuthRepositoryImpl implements IAuthRepository {
  async login(credentials: LoginInput): Promise<AuthSession> {
    const { data, error } = await authClient.signIn.email({
      email: credentials.email,
      password: credentials.password,
    });

    if (error || !data) {
      if (error?.code === 'EMAIL_NOT_VERIFIED' || error?.status === 403) {
        throw new EmailNotVerifiedError();
      }
      if (error?.status && INVALID_CREDENTIALS_STATUSES.has(error.status)) {
        throw new InvalidCredentialsError();
      }
      throw new AuthServiceError();
    }

    return {
      user: new User(toAuthUserDTO(data.user)),
      emailVerified: data.user.emailVerified ?? true,
    };
  }

  async register(input: RegistroVecinoInput): Promise<AuthSession> {
    const callbackURL =
      typeof window !== 'undefined' ? buildVerificationCallbackUrl(window.location.origin) : '/verificar-email';

    // El rol no se envía: el servidor siempre crea al usuario como `vecino`.
    const { data, error } = await authClient.signUp.email({
      name: input.name,
      email: input.email,
      password: input.password,
      callbackURL,
    });

    if (error || !data) {
      if (error?.code === 'USER_ALREADY_EXISTS' || (error?.status && EMAIL_TAKEN_STATUSES.has(error.status))) {
        throw new EmailAlreadyRegisteredError();
      }
      throw new AuthServiceError();
    }

    return {
      user: new User(toAuthUserDTO(data.user)),
      emailVerified: data.user.emailVerified ?? false,
    };
  }

  async logout(): Promise<void> {
    const { error } = await authClient.signOut();
    if (error) {
      throw new AuthServiceError();
    }
  }

  async getMe(): Promise<User> {
    const { data, error } = await authClient.getSession();
    if (error || !data?.user) {
      throw new AuthServiceError('No hay una sesión activa');
    }
    return new User(toAuthUserDTO(data.user));
  }

  async sendVerificationEmail(email: string, callbackURL?: string): Promise<void> {
    const resolvedCallback =
      callbackURL ??
      (typeof window !== 'undefined' ? buildVerificationCallbackUrl(window.location.origin) : '/verificar-email');

    const { error } = await authClient.sendVerificationEmail({
      email,
      callbackURL: resolvedCallback,
    });

    if (error) {
      if (error.status === 429 || error.code === 'AUTH_RATE_LIMIT') {
        throw new VerificationRateLimitError();
      }
      throw new AuthServiceError('No se pudo reenviar el correo de verificación.');
    }
  }

  async requestPasswordReset(email: string, redirectTo: string): Promise<void> {
    const { error } = await authClient.requestPasswordReset({
      email,
      redirectTo,
    });

    if (error) {
      if (error.status === 429 || error.code === 'AUTH_RATE_LIMIT') {
        throw new PasswordResetRateLimitError();
      }
      throw new AuthServiceError('No se pudo procesar la solicitud. Intentá de nuevo en unos minutos.');
    }
  }

  async resetPassword(token: string, newPassword: string): Promise<void> {
    const { error } = await authClient.resetPassword({
      token,
      newPassword,
    });

    if (error) {
      if (error.status === 429 || error.code === 'AUTH_RATE_LIMIT') {
        throw new PasswordResetRateLimitError();
      }
      if (error.status === 400 || error.code === 'INVALID_TOKEN') {
        throw new InvalidResetTokenError();
      }
      throw new AuthServiceError('No se pudo restablecer la contraseña. Intentá de nuevo.');
    }
  }
}
