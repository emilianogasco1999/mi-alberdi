/** Rutas de la aplicación web centralizadas para evitar strings sueltos. */
export const ROUTES = {
  home: '/',
  login: '/login',
  registro: '/registro',
  verificarEmail: '/verificar-email',
  perfil: '/perfil',
  planes: '/planes',
  faq: '/faq',
  quienesSomos: '/quienes-somos',
  admin: '/admin',
  adminUsuarios: '/admin/usuarios',
  dashboard: '/dashboard',
  negocioNuevo: '/dashboard/negocios/nuevo',
  negocioEditar: (id: string) => `/dashboard/negocios/${id}/editar` as const,
  comercioDetalle: (slug: string) => `/comercio/${slug}` as const,
  registroConReturnUrl: (returnUrl: string) =>
    `/registro?returnUrl=${encodeURIComponent(returnUrl)}` as const,
} as const;
