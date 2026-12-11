import type { CrearNegocioInput, CreateNegocioInput, NegocioResponseDto } from '@mi-alberdi/shared';
import type { INotificadorNegocio } from '@core/domain/ports/notificador-negocio.port.js';
import { LogNotificadorNegocio } from '@core/infrastructure/notifications/log-notificador-negocio.js';
import { safeNotify } from '@core/infrastructure/notifications/safe-notify.js';
import type { IRolUsuarioService } from '../../domain/ports/rol-usuario.service.port.js';
import { estadoInicialNegocio } from '../../domain/policies/estado-negocio.policy.js';
import type { INegociosRepository } from '../../domain/repositories/INegociosRepository.js';
import { toNegocioResponseDto } from '../helpers/negocio-response.mapper.js';
import { generateQrToken, generateUniqueSlug } from '../helpers/slug.helper.js';

export class CrearNegocioUseCase {
  constructor(
    private readonly repository: INegociosRepository,
    private readonly rolUsuarioService: IRolUsuarioService,
    private readonly notificador: INotificadorNegocio = new LogNotificadorNegocio(),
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

    const estadoInicial = estadoInicialNegocio(rolCreador);
    const created = await this.repository.createSimple(
      usuarioId,
      input,
      slug,
      qrCodeToken,
      (tx) => this.rolUsuarioService.promoverVecinoAComerciante(usuarioId, tx),
      estadoInicial,
    );

    if (estadoInicial === 'pendiente') {
      await safeNotify(() =>
        this.notificador.negocioCreado({
          negocioId: created.id,
          nombreComercial: created.nombreComercial,
          propietarioId: created.propietarioId,
        }),
      );
    }

    return toNegocioResponseDto(created);
  }
}
