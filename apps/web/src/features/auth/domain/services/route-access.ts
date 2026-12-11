import type { RolUsuario } from '@mi-alberdi/shared';

/** Formulario de alta de negocio: único tramo del dashboard abierto a un vecino. */
const FIRST_BUSINESS_ROUTE = '/dashboard/negocios/nuevo';
const DASHBOARD_ROUTE = '/dashboard';

const isUnder = (pathname: string, base: string): boolean =>
  pathname === base || pathname.startsWith(`${base}/`);

const normalize = (pathname: string): string =>
  pathname.length > 1 && pathname.endsWith('/') ? pathname.slice(0, -1) : pathname;

/**
 * Regla de acceso de las rutas privadas (primera línea en el edge; la API vuelve a
 * autorizar cada endpoint). Un vecino llega a crear su primer negocio, y al hacerlo
 * el backend lo promueve a comerciante; el resto del dashboard sigue cerrado.
 */
export function canAccessRoute(pathname: string, rol: RolUsuario): boolean {
  const path = normalize(pathname);

  if (isUnder(path, '/admin')) return rol === 'admin';

  if (isUnder(path, '/dashboard')) {
    if (rol === 'comerciante' || rol === 'admin') return true;
    // HU-12: a moderator only reaches the moderation panel, never business management.
    if (rol === 'moderador') return path === DASHBOARD_ROUTE;
    return rol === 'vecino' && path === FIRST_BUSINESS_ROUTE;
  }

  return true;
}
