import type { AppError } from '@core/domain/errors/appErrors.js';
import { usuariosMessages } from '../constants/usuarios.messages.js';

export class UsuarioNoEncontradoException extends Error implements AppError {
  readonly statusCode = usuariosMessages.usuarioNoEncontrado.statusCode;

  constructor(message: string = usuariosMessages.usuarioNoEncontrado.message) {
    super(message);
    this.name = 'UsuarioNoEncontradoException';
  }
}
