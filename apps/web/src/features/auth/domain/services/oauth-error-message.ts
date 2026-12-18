const OAUTH_ERROR_MESSAGES: Record<string, string> = {
  access_denied: 'Cancelaste el inicio de sesión con Google. Podés intentarlo de nuevo cuando quieras.',
  account_not_linked: 'Ya existe una cuenta con ese correo. Ingresá con tu correo y contraseña.',
  state_mismatch: 'La sesión de Google expiró o no es válida. Intentá ingresar nuevamente.',
  invalid_code: 'La sesión de Google expiró o no es válida. Intentá ingresar nuevamente.',
};

const DEFAULT_OAUTH_ERROR_MESSAGE =
  'No pudimos completar el ingreso con Google. Intentá de nuevo en unos minutos.';

/**
 * Traduce códigos de error devueltos por Better Auth / Google OAuth a mensajes claros para el usuario.
 */
export function resolveOAuthErrorMessage(errorCode?: string | null): string | null {
  if (!errorCode) return null;
  const normalized = errorCode.trim().toLowerCase();
  if (!normalized) return null;
  return OAUTH_ERROR_MESSAGES[normalized] ?? DEFAULT_OAUTH_ERROR_MESSAGE;
}
