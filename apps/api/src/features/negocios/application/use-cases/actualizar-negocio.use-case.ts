import type {
  ActualizarNegocioInput,
  NegocioResponseDto,
  UpdateNegocioInput,
} from '@mi-alberdi/shared';
import { ForbiddenError, NotFoundError } from '@core/domain/errors/appErrors.js';
import { estadoTrasEdicionDelDueno } from '../../domain/policies/estado-negocio.policy.js';
import type { INegociosRepository } from '../../domain/repositories/INegociosRepository.js';
import { toNegocioResponseDto } from '../helpers/negocio-response.mapper.js';
import type { AssetsSubidos } from './subir-assets-negocio.use-case.js';

export class ActualizarNegocioUseCase {
  constructor(private readonly repository: INegociosRepository) {}

  /**
   * `subirAssets` runs only after the ownership check, so a user who does not own the business
   * can never make the API store files.
   */
  async execute(
    negocioId: string,
    usuarioId: string,
    input: ActualizarNegocioInput | UpdateNegocioInput,
    subirAssets?: () => Promise<AssetsSubidos>,
  ): Promise<NegocioResponseDto> {
    const negocio = await this.repository.findById(negocioId);
    if (!negocio) {
      throw NotFoundError('El perfil de negocio no existe');
    }

    if (negocio.propietarioId !== usuarioId) {
      throw ForbiddenError('No tenés permisos para modificar este negocio');
    }

    // Defense in depth: the contract already strips `estado`, but an owner must never set it.
    const { estado: _estadoIgnorado, ...datos } = input as typeof input & { estado?: unknown };

    const assets = subirAssets ? await subirAssets() : {};
    const nuevoEstado = estadoTrasEdicionDelDueno(negocio.estado);
    const updated = await this.repository.update(
      negocioId,
      { ...datos, ...assets },
      nuevoEstado ? { estado: nuevoEstado, motivoRechazo: null } : undefined,
    );
    return toNegocioResponseDto(updated);
  }
}
