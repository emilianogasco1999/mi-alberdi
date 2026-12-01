/** Puerto para cambiar el rol del propietario cuando publica su primer negocio. */
export interface IRolUsuarioService {
  /**
   * Convierte a `comerciante` al usuario que sigue siendo `vecino`.
   * Idempotente: cualquier otro rol (comerciante, moderador, admin) no se modifica.
   */
  promoverVecinoAComerciante(usuarioId: string): Promise<void>;
}
