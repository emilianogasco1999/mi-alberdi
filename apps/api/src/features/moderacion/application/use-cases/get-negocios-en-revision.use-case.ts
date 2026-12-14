import { ClientError } from '@core/domain/errors/appErrors.js';
import type {
  ListadoPaginadoDTO,
  NegocioEnRevisionDTO,
  QueryListadosModeracionInput,
} from '@mi-alberdi/shared';
import { moderacionMessages } from '../../domain/constants/moderacion.messages.js';
import type { IModeracionRepository } from '../../domain/repositories/IModeracionRepository.js';

const ESTADOS_LISTABLES = ['pendiente', 'rechazado'] as const;

export class GetNegociosEnRevisionUseCase {
  constructor(private readonly moderacionRepo: IModeracionRepository) {}

  async execute(
    query: QueryListadosModeracionInput,
  ): Promise<ListadoPaginadoDTO<NegocioEnRevisionDTO>> {
    const estado = query.estado ?? 'pendiente';
    if (!(ESTADOS_LISTABLES as readonly string[]).includes(estado)) {
      throw ClientError(
        moderacionMessages.estadoRevisionInvalido.message,
        moderacionMessages.estadoRevisionInvalido.statusCode,
      );
    }

    return this.moderacionRepo.getNegociosEnRevision({
      ...query,
      estado: estado as (typeof ESTADOS_LISTABLES)[number],
    });
  }
}
