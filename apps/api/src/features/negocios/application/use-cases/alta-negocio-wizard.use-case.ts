import type { AltaNegocioWizardInput, NegocioDTO } from '@mi-alberdi/shared';
import type { IRolUsuarioService } from '../../domain/ports/rol-usuario.service.port.js';
import type { INegociosRepository } from '../../domain/repositories/INegociosRepository.js';
import { generateQrToken, generateUniqueSlug } from '../helpers/slug.helper.js';

export class AltaNegocioWizardUseCase {
  constructor(
    private readonly repository: INegociosRepository,
    private readonly rolUsuarioService: IRolUsuarioService,
  ) {}

  async execute(propietarioId: string, input: AltaNegocioWizardInput): Promise<NegocioDTO> {
    const slug = await generateUniqueSlug(input.negocio.nombreComercial, this.repository);
    const qrCodeToken = generateQrToken();

    const negocio = await this.repository.createFromWizard(
      propietarioId,
      input,
      slug,
      qrCodeToken,
      (tx) => this.rolUsuarioService.promoverVecinoAComerciante(propietarioId, tx),
    );

    return negocio;
  }
}

