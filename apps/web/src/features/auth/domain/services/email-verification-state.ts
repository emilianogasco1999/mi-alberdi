import { isSafeInternalPath } from './post-login-route';

export type VerificationScreenState = 'enviado' | 'verificado' | 'error';

export interface ResolveVerificationStateInput {
  estado?: string | null;
  error?: string | null;
}

/**
 * Resuelve qué pantalla debe mostrarse en `/verificar-email` según los query params.
 * Prioriza `error` (retorno fallido de Better Auth), luego `estado=enviado` (post-registro),
 * y por defecto `'verificado'` (retorno exitoso de Better Auth).
 */
export function resolveVerificationScreenState({
  estado,
  error,
}: ResolveVerificationStateInput): VerificationScreenState {
  if (error && error.trim().length > 0) {
    return 'error';
  }

  if (estado === 'enviado') {
    return 'enviado';
  }

  return 'verificado';
}

const VERIFICATION_ERROR_MESSAGES: Record<string, string> = {
  TOKEN_EXPIRED: 'El enlace de verificación venció. Solicitá uno nuevo para activar tu cuenta.',
  INVALID_TOKEN: 'El enlace de verificación no es válido o ya fue utilizado.',
  USER_NOT_FOUND: 'No encontramos una cuenta asociada a este enlace de verificación.',
};

/** Traduce códigos de error de Better Auth a mensajes claros en español. */
export function getVerificationErrorMessage(errorCode?: string | null): string {
  if (!errorCode) {
    return 'No pudimos verificar tu correo electrónico. Solicitá un nuevo enlace para continuar.';
  }

  return (
    VERIFICATION_ERROR_MESSAGES[errorCode.toUpperCase()] ??
    'El enlace de verificación venció o no es válido. Solicitá uno nuevo para continuar.'
  );
}

/** Construye la URL de `/verificar-email?estado=enviado&email=...` preservando `returnUrl` seguro. */
export function buildEmailSentRoute(email: string, returnUrl?: string | null): string {
  const params = new URLSearchParams({
    estado: 'enviado',
    email: email.trim(),
  });

  if (returnUrl && isSafeInternalPath(returnUrl)) {
    params.set('returnUrl', returnUrl);
  }

  return `/verificar-email?${params.toString()}`;
}

/** Construye el `callbackURL` que Better Auth usará tras validar el token de verificación. */
export function buildVerificationCallbackUrl(origin: string, returnUrl?: string | null): string {
  const base = `${origin.replace(/\/$/, '')}/verificar-email`;
  if (!returnUrl || !isSafeInternalPath(returnUrl)) {
    return base;
  }

  const params = new URLSearchParams({ returnUrl });
  return `${base}?${params.toString()}`;
}
