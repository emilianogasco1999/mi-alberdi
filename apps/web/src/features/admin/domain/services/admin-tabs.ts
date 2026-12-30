export type AdminTab =
  | 'revision'
  | 'pendientes'
  | 'activos'
  | 'usuarios'
  | 'reportes'
  | 'farmacias';

export type RolPanelModeracion = 'admin' | 'moderador';

const TABS_POR_ROL: Record<RolPanelModeracion, readonly AdminTab[]> = {
  admin: ['revision', 'pendientes', 'activos', 'usuarios', 'reportes', 'farmacias'],
  // No 'activos': its listing endpoint is admin-only; the moderator panel is moderation only (S4).
  moderador: ['revision', 'pendientes', 'reportes', 'farmacias'],
};

const TAB_POR_DEFECTO: AdminTab = 'pendientes';

export const ADMIN_TABS: ReadonlySet<string> = new Set(TABS_POR_ROL.admin);

export function getAllowedTabs(rol: RolPanelModeracion): readonly AdminTab[] {
  return TABS_POR_ROL[rol];
}

/** Returns the requested tab when the role can see it; otherwise the first allowed one. */
export function resolveActiveTab(
  requested: AdminTab | undefined,
  rol: RolPanelModeracion,
): AdminTab {
  const allowed = getAllowedTabs(rol);
  const tab = requested ?? TAB_POR_DEFECTO;
  return allowed.includes(tab) ? tab : allowed[0];
}
