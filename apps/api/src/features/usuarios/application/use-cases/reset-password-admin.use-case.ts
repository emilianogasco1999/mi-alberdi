import type { ResetPasswordAdminResponseDto } from '@mi-alberdi/shared';
import type { IAuthService } from '../../domain/ports/auth.service.port.js';
import { generarContrasenaTemporal } from '../../domain/services/password-temporal.generator.js';

export class ResetPasswordAdminUseCase {
  constructor(private readonly authService: IAuthService) {}

  async execute(userId: string): Promise<ResetPasswordAdminResponseDto> {
    const contrasenaTemporal = generarContrasenaTemporal();
    await this.authService.resetPasswordByAdmin(userId, contrasenaTemporal);

    return {
      usuarioId: userId,
      contrasenaTemporal,
      debeCambiarContrasena: true,
    };
  }
}
