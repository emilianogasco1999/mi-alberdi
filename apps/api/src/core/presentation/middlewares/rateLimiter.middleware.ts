import rateLimit from 'express-rate-limit';

export const generalRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 120,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    ok: false,
    error: {
      code: 'TOO_MANY_REQUESTS',
      message: 'Demasiadas peticiones, intentá nuevamente en un minuto.',
    },
  },
});

export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  skipSuccessfulRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    ok: false,
    error: {
      code: 'AUTH_RATE_LIMIT',
      message: 'Demasiados intentos de inicio de sesión. Bloqueado temporalmente.',
    },
  },
});


/**
 * Registro público: cuenta TODOS los intentos (a diferencia de authRateLimiter, que
 * ignora los exitosos) para frenar la creación masiva de cuentas desde una misma IP.
 */
export const signUpRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    ok: false,
    error: {
      code: 'AUTH_RATE_LIMIT',
      message: 'Demasiados intentos de registro. Intentá nuevamente en unos minutos.',
    },
  },
});

/**
 * Reenvío de correo de verificación: evita abuso de SMTP y spam desde una misma IP.
 */
export const verificationEmailRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    ok: false,
    error: {
      code: 'AUTH_RATE_LIMIT',
      message:
        'Demasiados intentos de reenvío de verificación. Intentá nuevamente en unos minutos.',
    },
  },
});

/**
 * Solicitud de restablecimiento de contraseña: frena abuso de SMTP y spam desde una misma IP.
 * Cuenta todos los intentos porque la respuesta es siempre 200 neutra.
 */
export const passwordResetRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    ok: false,
    error: {
      code: 'AUTH_RATE_LIMIT',
      message:
        'Demasiados intentos de recuperación de contraseña. Intentá nuevamente en unos minutos.',
    },
  },
});
