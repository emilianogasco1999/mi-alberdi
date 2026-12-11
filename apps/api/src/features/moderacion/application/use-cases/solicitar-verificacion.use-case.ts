import {
  ClientError,
  ForbiddenError,
  NotFoundError,
} from '@core/domain/errors/appErrors.js';
import type {
  SolicitarVerificacionInput,
  SolicitudVerificacionDTO,
} from '@mi-alberdi/shared';
import type { INotificadorVerificacion } from '@core/domain/ports/notificador-verificacion.port.js';
import { LogNotificadorVerificacion } from '@core/infrastructure/notifications/log-notificador-verificacion.js';
import { safeNotify } from '@core/infrastructure/notifications/safe-notify.js';
import type { IModeracionRepository } from '../../domain/repositories/IModeracionRepository.js';

export class SolicitarVerificacionUseCase {
  constructor(
    private readonly moderacionRepo: IModeracionRepository,
    private readonly notificador: INotificadorVerificacion = new LogNotificadorVerificacion(),
  ) {}

  async execute(
    input: SolicitarVerificacionInput,
    solicitanteId: string,
  ): Promise<SolicitudVerificacionDTO> {
    const negocio = await this.moderacionRepo.findNegocioById(input.negocioId);

    if (!negocio) {
      throw NotFoundError('El comercio especificado no existe');
    }

    if (negocio.propietarioId !== solicitanteId) {
      throw ForbiddenError(
        'Solo el propietario del comercio puede solicitar su verificación',
      );
    }

    if (negocio.verificacion === 'aprobada') {
      throw ClientError('El comercio ya se encuentra verificado', 400);
    }

    const pending = await this.moderacionRepo.findPendingVerificacionByNegocio(
      input.negocioId,
    );

    if (pending) {
      throw ClientError(
        'Ya existe una solicitud de verificación pendiente para este comercio',
        400,
      );
    }

    const solicitud = await this.moderacionRepo.crearSolicitudVerificacion({
      ...input,
      solicitanteId,
    });

    await safeNotify(() =>
      this.notificador.solicitudRecibida({
        negocioId: solicitud.negocioId,
        nombreComercial: solicitud.nombreNegocio,
        solicitanteId: solicitud.solicitanteId,
      }),
    );

    return solicitud;
  }
}
