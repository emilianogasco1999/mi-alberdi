export interface NegocioNotificacionPayload {
  negocioId: string;
  nombreComercial: string;
  propietarioId: string;
}

export interface NegocioRechazadoPayload extends NegocioNotificacionPayload {
  motivo: string;
}

/**
 * Notifies the owner about review events of a business (HU-12 / S5).
 * Real delivery (email) is deferred to POW-217; implementations must not throw
 * in a way the caller depends on, but callers still guard against failures.
 */
export interface INotificadorNegocio {
  negocioCreado(payload: NegocioNotificacionPayload): Promise<void>;
  negocioAprobado(payload: NegocioNotificacionPayload): Promise<void>;
  negocioRechazado(payload: NegocioRechazadoPayload): Promise<void>;
}
