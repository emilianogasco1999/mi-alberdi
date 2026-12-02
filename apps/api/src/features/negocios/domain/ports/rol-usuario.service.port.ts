/** Puerto para cambiar el rol del propietario cuando publica su primer negocio. */
export interface IRolUsuarioService {
  /**
   * Convierte a `comerciante` al usuario que sigue siendo `vecino`.
   * Idempotente: cualquier otro rol (comerciante, moderador, admin) no se modifica.
   * Acepta un handle transaccional opaco opcional para ejecutar en la misma transacción.
   */
  promoverVecinoAComerciante(usuarioId: string, tx?: unknown): Promise<void>;
}
