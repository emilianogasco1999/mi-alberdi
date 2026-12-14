import type { AltaNegocioWizardInput, NegocioDTO } from '@mi-alberdi/shared';
import type { INotificadorNegocio } from '@core/domain/ports/notificador-negocio.port.js';
import { LogNotificadorNegocio } from '@core/infrastructure/notifications/log-notificador-negocio.js';
import { safeNotify } from '@core/infrastructure/notifications/safe-notify.js';
import type { IRolUsuarioService } from '../../domain/ports/rol-usuario.service.port.js';
import { estadoInicialNegocio } from '../../domain/policies/estado-negocio.policy.js';
import type { INegociosRepository } from '../../domain/repositories/INegociosRepository.js';
import { generateQrToken, generateUniqueSlug } from '../helpers/slug.helper.js';

export class AltaNegocioWizardUseCase {
  constructor(
    private readonly repository: INegociosRepository,
    private readonly rolUsuarioService: IRolUsuarioService,
    private readonly notificador: INotificadorNegocio = new LogNotificadorNegocio(),
  ) {}

  /** `rolCreador`: an admin publishes directly, anyone else waits for review (HU-12). */
  async execute(
    propietarioId: string,
    input: AltaNegocioWizardInput,
    rolCreador?: string,
  ): Promise<NegocioDTO> {
    const slug = await generateUniqueSlug(input.negocio.nombreComercial, this.repository);
    const qrCodeToken = generateQrToken();

    const estadoInicial = estadoInicialNegocio(rolCreador);
    const negocio = await this.repository.createFromWizard(
      propietarioId,
      input,
      slug,
      qrCodeToken,
      (tx) => this.rolUsuarioService.promoverVecinoAComerciante(propietarioId, tx),
      estadoInicial,
    );

    if (estadoInicial === 'pendiente') {
      await safeNotify(() =>
        this.notificador.negocioCreado({
          negocioId: negocio.id,
          nombreComercial: negocio.nombreComercial,
          propietarioId: negocio.propietarioId,
        }),
      );
    }

    return negocio;
  }
}

