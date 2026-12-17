import type {
  INotificadorVerificacion,
  VerificacionRecibidaPayload,
  VerificacionResueltaPayload,
} from '../../domain/ports/notificador-verificacion.port.js';

export class LogNotificadorVerificacion implements INotificadorVerificacion {
  async solicitudRecibida(p: VerificacionRecibidaPayload): Promise<void> {
    console.info(
      `[notificador-verificacion] solicitud-recibida negocioId=${p.negocioId} solicitanteId=${p.solicitanteId} nombre="${p.nombreComercial}"`,
    );
  }

  async solicitudResuelta(p: VerificacionResueltaPayload): Promise<void> {
    console.info(
      `[notificador-verificacion] solicitud-resuelta estado=${p.estado} negocioId=${p.negocioId} solicitanteId=${p.solicitanteId} nombre="${p.nombreComercial}"`,
    );
  }
}
