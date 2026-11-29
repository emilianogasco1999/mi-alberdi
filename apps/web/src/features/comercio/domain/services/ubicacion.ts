import type { UbicacionNegocioDTO } from '@mi-alberdi/shared';

export function getUbicacionPrincipal(
  ubicaciones: UbicacionNegocioDTO[],
): UbicacionNegocioDTO | undefined {
  return ubicaciones.find((u) => u.esPrincipal) ?? ubicaciones[0];
}

/**
 * One-line address for the header. The API already masks the street when
 * `mostrarDireccionExacta` is false ("Zona Barrio X"), so we never append more detail then.
 */
export function getDireccionCorta(ubicacion: UbicacionNegocioDTO): string {
  return ubicacion.mostrarDireccionExacta && ubicacion.barrio
    ? `${ubicacion.direccionEscrita}, ${ubicacion.barrio}`
    : ubicacion.direccionEscrita;
}

/** Social links are user-provided: only http(s) URLs are rendered (blocks `javascript:` and similar). */
export function esUrlHttp(url: string | null | undefined): url is string {
  if (!url) return false;
  try {
    const { protocol } = new URL(url);
    return protocol === 'https:' || protocol === 'http:';
  } catch {
    return false;
  }
}
