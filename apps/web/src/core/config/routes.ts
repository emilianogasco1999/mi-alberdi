/** Rutas de la aplicación web centralizadas para evitar strings sueltos. */
export const ROUTES = {
  home: '/',
  login: '/login',
  loginRestablecida: '/login?restablecida=1',
  registro: '/registro',
  verificarEmail: '/verificar-email',
  olvideContrasena: '/olvide-contrasena',
  restablecerContrasena: '/restablecer-contrasena',
  perfil: '/perfil',
  planes: '/planes',
  faq: '/faq',
  quienesSomos: '/quienes-somos',
  negocios: '/negocios',
  negociosConFiltros: (q?: string, tipo?: string) => {
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (tipo && tipo !== 'todos') params.set('tipo', tipo);
    const query = params.toString();
    return query ? `/negocios?${query}` : '/negocios';
  },
  admin: '/admin',
  adminUsuarios: '/admin/usuarios',
  accesoDenegado: '/acceso-denegado',
  accesoDenegadoConOrigen: (from: string) =>
    `/acceso-denegado?from=${encodeURIComponent(from)}` as const,
  dashboard: '/dashboard',
  negocioNuevo: '/dashboard/negocios/nuevo',
  negocioEditar: (id: string) => `/dashboard/negocios/${id}/editar` as const,
  comercioDetalle: (slug: string) => `/comercio/${slug}` as const,
  registroConReturnUrl: (returnUrl: string) =>
    `/registro?returnUrl=${encodeURIComponent(returnUrl)}` as const,
} as const;
