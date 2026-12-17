export class InvalidCredentialsError extends Error {
  constructor() {
    super('Correo o contraseña incorrectos.');
    this.name = 'InvalidCredentialsError';
  }
}

export class AuthServiceError extends Error {
  constructor(message = 'No se pudo completar la operación de autenticación.') {
    super(message);
    this.name = 'AuthServiceError';
  }
}

export class EmailAlreadyRegisteredError extends Error {
  constructor() {
    super('Este correo ya está registrado. Iniciá sesión o usá otro.');
    this.name = 'EmailAlreadyRegisteredError';
  }
}

export class EmailNotVerifiedError extends Error {
  constructor() {
    super('Tu correo electrónico todavía no fue verificado. Revisá tu casilla o reenviá el enlace.');
    this.name = 'EmailNotVerifiedError';
  }
}

export class VerificationRateLimitError extends Error {
  constructor() {
    super('Alcanzaste el límite de reenvíos. Esperá unos minutos antes de volver a intentarlo.');
    this.name = 'VerificationRateLimitError';
  }
}

export class InvalidResetTokenError extends Error {
  constructor() {
    super('El enlace de recuperación venció, es inválido o ya fue utilizado.');
    this.name = 'InvalidResetTokenError';
  }
}

export class PasswordResetRateLimitError extends Error {
  constructor() {
    super('Alcanzaste el límite de solicitudes. Esperá unos minutos antes de volver a intentarlo.');
    this.name = 'PasswordResetRateLimitError';
  }
}
