import { ROLES_USUARIO, ROLES_USUARIO_VALUES, type RolUsuario } from '@mi-alberdi/shared';

export interface SessionSummary {
  email: string;
  rol: RolUsuario;
}

const VALID_ROLES = new Set<string>(ROLES_USUARIO_VALUES);

export function parseRolUsuario(rawRole?: string | null): RolUsuario {
  if (rawRole && VALID_ROLES.has(rawRole)) {
    return rawRole as RolUsuario;
  }
  return ROLES_USUARIO.VECINO;
}
