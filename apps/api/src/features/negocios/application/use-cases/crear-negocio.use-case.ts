import type { CrearNegocioInput, CreateNegocioInput, NegocioResponseDto } from '@mi-alberdi/shared';
import type { IRolUsuarioService } from '../../domain/ports/rol-usuario.service.port.js';
import { estadoInicialNegocio } from '../../domain/policies/estado-negocio.policy.js';
import type { INegociosRepository } from '../../domain/repositories/INegociosRepository.js';
import { toNegocioResponseDto } from '../helpers/negocio-response.mapper.js';
import { generateQrToken, generateUniqueSlug } from '../helpers/slug.helper.js';

export class CrearNegocioUseCase {
  constructor(
    private readonly repository: INegociosRepository,
    private readonly rolUsuarioService: IRolUsuarioService,
  ) {}

  async execute(
    usuarioId: string,
    input: CrearNegocioInput | CreateNegocioInput,
    /** Role of the user who creates it: an admin publishes directly, anyone else waits for review. */
    rolCreador?: string,
  ): Promise<NegocioResponseDto> {
    const nombreBase =
      'nombre' in input && input.nombre ? input.nombre : input.nombreComercial;
    const slug = await generateUniqueSlug(nombreBase, this.repository);
    const qrCodeToken = generateQrToken();

    const created = await this.repository.createSimple(
      usuarioId,
      input,
      slug,
      qrCodeToken,
      (tx) => this.rolUsuarioService.promoverVecinoAComerciante(usuarioId, tx),
      estadoInicialNegocio(rolCreador),
    );

    return toNegocioResponseDto(created);
  }
}
