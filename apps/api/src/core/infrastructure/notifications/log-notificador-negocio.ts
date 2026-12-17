import type {
  INotificadorNegocio,
  NegocioNotificacionPayload,
  NegocioRechazadoPayload,
} from '../../domain/ports/notificador-negocio.port.js';

/** Log-only adapter: logs ids and business name only (no PII). Emails come with POW-217. */
export class LogNotificadorNegocio implements INotificadorNegocio {
  async negocioCreado(p: NegocioNotificacionPayload): Promise<void> {
    this.log('negocio-creado', p);
  }

  async negocioAprobado(p: NegocioNotificacionPayload): Promise<void> {
    this.log('negocio-aprobado', p);
  }

  async negocioRechazado(p: NegocioRechazadoPayload): Promise<void> {
    this.log('negocio-rechazado', p);
  }

  private log(evento: string, p: NegocioNotificacionPayload): void {
    console.info(
      `[notificador-negocio] ${evento} negocioId=${p.negocioId} propietarioId=${p.propietarioId} nombre="${p.nombreComercial}"`,
    );
  }
}
