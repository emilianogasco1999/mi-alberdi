import { ClientError, NotFoundError } from '@core/domain/errors/appErrors.js';
import type { INotificadorNegocio } from '@core/domain/ports/notificador-negocio.port.js';
import { LogNotificadorNegocio } from '@core/infrastructure/notifications/log-notificador-negocio.js';
import { safeNotify } from '@core/infrastructure/notifications/safe-notify.js';
import type { NegocioRevisadoDTO, ResolverRevisionNegocioInput } from '@mi-alberdi/shared';
import { moderacionMessages } from '../../domain/constants/moderacion.messages.js';
import type { IModeracionRepository } from '../../domain/repositories/IModeracionRepository.js';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export class ResolverRevisionNegocioUseCase {
  constructor(
    private readonly moderacionRepo: IModeracionRepository,
    private readonly notificador: INotificadorNegocio = new LogNotificadorNegocio(),
  ) {}

  async execute(
    negocioId: string,
    input: ResolverRevisionNegocioInput,
    revisadoPorId: string,
  ): Promise<NegocioRevisadoDTO> {
    // A malformed id cannot match a business; answer 404 instead of letting Prisma fail on the uuid column.
    const negocio = UUID_REGEX.test(negocioId)
      ? await this.moderacionRepo.findNegocioParaRevision(negocioId)
      : null;
    if (!negocio) {
      throw NotFoundError(moderacionMessages.negocioNoEncontrado.message);
    }

    const yaResuelto = () =>
      ClientError(
        moderacionMessages.negocioYaResuelto.message,
        moderacionMessages.negocioYaResuelto.statusCode,
      );

    if (negocio.estado !== 'pendiente') {
      throw yaResuelto();
    }

    const aprobar = input.decision === 'aprobar';
    const motivo = aprobar ? null : (input.motivo?.trim() ?? '');

    const resultado = await this.moderacionRepo.resolverRevisionNegocio(
      negocioId,
      { estado: aprobar ? 'activo' : 'rechazado', motivoRechazo: motivo },
      revisadoPorId,
    );
    if (!resultado) {
      throw yaResuelto();
    }

    const base = {
      negocioId: negocio.id,
      nombreComercial: negocio.nombreComercial,
      propietarioId: negocio.propietarioId,
    };
    await safeNotify(() =>
      aprobar
        ? this.notificador.negocioAprobado(base)
        : this.notificador.negocioRechazado({ ...base, motivo: motivo ?? '' }),
    );

    return resultado;
  }
}
