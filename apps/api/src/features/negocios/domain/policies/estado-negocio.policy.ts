import type { EstadoNegocio } from '@mi-alberdi/shared';

/**
 * HU-12: a business created by an admin is published right away; any other creator
 * (comerciante, vecino or an unknown role) waits for review. Unknown roles fail closed.
 */
export const estadoInicialNegocio = (rolCreador?: string): EstadoNegocio =>
  rolCreador?.toLowerCase() === 'admin' ? 'activo' : 'pendiente';

/**
 * HU-12: when the owner edits a rejected business it goes back to review.
 * Returns `undefined` when the edit must not change the state (edits to published
 * businesses are reviewed in V2).
 */
export const estadoTrasEdicionDelDueno = (estadoActual: EstadoNegocio): EstadoNegocio | undefined =>
  estadoActual === 'rechazado' ? 'pendiente' : undefined;
