export interface VerificacionRecibidaPayload {
  negocioId: string;
  nombreComercial: string;
  solicitanteId: string;
}

export interface VerificacionResueltaPayload extends VerificacionRecibidaPayload {
  estado: 'aprobada' | 'rechazada';
  motivoRechazo?: string | null;
}

/**
 * Notifica al solicitante cuando se recibe o resuelve una solicitud de verificación.
 */
export interface INotificadorVerificacion {
  solicitudRecibida(payload: VerificacionRecibidaPayload): Promise<void>;
  solicitudResuelta(payload: VerificacionResueltaPayload): Promise<void>;
}
