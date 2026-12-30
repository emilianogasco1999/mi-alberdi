'use client';

import { useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Briefcase,
  BriefcaseMedical,
  ClipboardCheck,
  ChevronDown,
  KeyRound,
  LayoutGrid,
  Plus,
  Search,
  ShieldCheck,
  Star,
  UserPlus,
} from 'lucide-react';
import { toast } from 'sonner';
import type {
  ApiSuccessResponse,
  ListadoPaginadoDTO,
  ReporteModeracionDTO,
  SolicitudVerificacionDTO,
} from '@mi-alberdi/shared';
import { apiClient } from '@/core/api/api.client';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Pagination } from '@/components/ui/pagination';
import { ResponsiveModal } from '@/components/ui/responsive-modal';
import { ScrollableList } from '@/components/ui/scrollable-list';
import { FormSkeleton, ListRowSkeleton } from '@/components/ui/skeleton';
import { useUsuariosAdmin } from '../hooks/useUsuariosAdmin';
import { useResetPasswordAdminMutation } from '../mutations/useResetPasswordAdminMutation';
import type { UsuarioAdminItem } from '../../domain/repositories/usuarios-admin.repository.interface';
import {
  CredencialesModal,
  type CredencialesGeneradas,
} from '../../components/credenciales-modal';
import {
  getAllowedTabs,
  resolveActiveTab,
  type AdminTab,
  type RolPanelModeracion,
} from '../../domain/services/admin-tabs';
import { cn } from '@/lib/utils';

const NegocioForm = dynamic(
  () =>
    import('@/features/dashboard/presentation/components/negocio-form').then(
      (mod) => mod.NegocioForm,
    ),
  { loading: () => <FormSkeleton label="Cargando formulario de comercio" /> },
);

const CrearComercianteForm = dynamic(
  () =>
    import('../../components/crear-comerciante-form').then((mod) => mod.CrearComercianteForm),
  { loading: () => <FormSkeleton label="Cargando formulario de usuario" /> },
);

const NegociosRevisionTab = dynamic(
  () => import('./NegociosRevisionTab').then((mod) => mod.NegociosRevisionTab),
  { loading: () => <ListRowSkeleton count={5} label="Cargando negocios por revisar" /> },
);

const FarmaciasAdminTab = dynamic(
  () => import('./FarmaciasAdminTab').then((mod) => mod.FarmaciasAdminTab),
  { loading: () => <ListRowSkeleton count={4} label="Cargando farmacias de turno" /> },
);

export type { AdminTab } from '../../domain/services/admin-tabs';

const LIMITE_POR_PAGINA = 10;

interface NegocioActivoAdminItem {
  id: string;
  slug: string;
  nombreComercial: string;
  tipoPerfil: string;
  estado: string;
  verificacion: string;
  rubroNombre: string;
  propietarioNombre: string;
  propietarioEmail: string;
  creadoEn: string;
}

const SIDEBAR_ITEMS: Readonly<
  Record<AdminTab, { label: string; icon: React.ComponentType<{ className?: string }> }>
> = {
  revision: { label: 'Negocios por revisar', icon: ClipboardCheck },
  pendientes: { label: 'Verificaciones pendientes', icon: Briefcase },
  activos: { label: 'Negocios activos', icon: LayoutGrid },
  usuarios: { label: 'Usuarios', icon: Star },
  reportes: { label: 'Reportes', icon: ShieldCheck },
  farmacias: { label: 'Farmacias de turno', icon: BriefcaseMedical },
};

interface AdminDashboardViewProps {
  nombre?: string;
  initialTab?: AdminTab;
  rol: RolPanelModeracion;
}

export function AdminDashboardView({ nombre, initialTab, rol }: AdminDashboardViewProps) {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<AdminTab>(() => resolveActiveTab(initialTab, rol));
  const [busqueda, setBusqueda] = useState('');
  const [rubro, setRubro] = useState('Todos los rubros');
  const [paginaPendientes, setPaginaPendientes] = useState(1);

  const [busquedaActivos, setBusquedaActivos] = useState('');
  const [paginaActivos, setPaginaActivos] = useState(1);

  const [busquedaUsuarioInput, setBusquedaUsuarioInput] = useState('');
  const [busquedaUsuario, setBusquedaUsuario] = useState('');
  const [paginaUsuarios, setPaginaUsuarios] = useState(1);
  const [mostrarCrearUsuario, setMostrarCrearUsuario] = useState(false);
  const [comercioModalPropietarioId, setComercioModalPropietarioId] = useState<string | null>(null);
  const [usuarioAResetear, setUsuarioAResetear] = useState<UsuarioAdminItem | null>(null);
  const [credencialesReset, setCredencialesReset] = useState<CredencialesGeneradas | null>(null);

  const [paginaReportes, setPaginaReportes] = useState(1);
  const [solicitudARechazar, setSolicitudARechazar] = useState<SolicitudVerificacionDTO | null>(
    null,
  );
  const [motivoRechazo, setMotivoRechazo] = useState('');
  const [motivoError, setMotivoError] = useState<string | null>(null);

  const resetPasswordMutation = useResetPasswordAdminMutation();

  const handleConfirmarResetPassword = async () => {
    if (!usuarioAResetear) return;
    try {
      const result = await resetPasswordMutation.mutateAsync(usuarioAResetear.id);
      const target = usuarioAResetear;
      setUsuarioAResetear(null);
      setCredencialesReset({
        nombre: target.nombre,
        email: target.email,
        password: result.contrasenaTemporal,
      });
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'No pudimos generar la contraseña temporal.',
      );
    }
  };

  const verificacionesQuery = useQuery({
    queryKey: ['admin', 'verificaciones', paginaPendientes],
    queryFn: async () => {
      const { data } = await apiClient.get<
        ApiSuccessResponse<ListadoPaginadoDTO<SolicitudVerificacionDTO>>
      >('/moderacion/verificaciones', {
        params: { pagina: paginaPendientes, limite: LIMITE_POR_PAGINA, estado: 'pendiente' },
      });
      return data.data;
    },
    enabled: activeTab === 'pendientes',
  });

  const resolverVerificacionMutation = useMutation({
    mutationFn: async ({
      id,
      aprobar,
      motivo,
    }: {
      id: string;
      aprobar: boolean;
      motivo?: string;
    }) => {
      await apiClient.patch(`/moderacion/verificaciones/${id}/resolver`, {
        estado: aprobar ? 'aprobada' : 'rechazada',
        ...(aprobar ? {} : { motivoRechazo: motivo }),
      });
    },
    onSuccess: (_data, variables) => {
      toast.success(variables.aprobar ? 'Solicitud aprobada.' : 'Solicitud rechazada.');
      if (!variables.aprobar) {
        setSolicitudARechazar(null);
        setMotivoRechazo('');
        setMotivoError(null);
      }
      void queryClient.invalidateQueries({ queryKey: ['admin', 'verificaciones'] });
      void queryClient.invalidateQueries({ queryKey: ['admin', 'negocios-activos'] });
    },
    onError: () => {
      toast.error('No pudimos resolver la solicitud. Intentá de nuevo.');
    },
  });

  const handleConfirmarRechazo = () => {
    if (!solicitudARechazar) return;
    const trimmed = motivoRechazo.trim();
    if (!trimmed) {
      setMotivoError('Debés ingresar un motivo si rechazás la verificación.');
      return;
    }
    setMotivoError(null);
    resolverVerificacionMutation.mutate({
      id: solicitudARechazar.id,
      aprobar: false,
      motivo: trimmed,
    });
  };

  const negociosActivosQuery = useQuery({
    queryKey: ['admin', 'negocios-activos', paginaActivos, busquedaActivos.trim()],
    queryFn: async () => {
      const { data } = await apiClient.get<
        ApiSuccessResponse<ListadoPaginadoDTO<NegocioActivoAdminItem>>
      >('/negocios/admin/listado', {
        params: {
          pagina: paginaActivos,
          limite: LIMITE_POR_PAGINA,
          ...(busquedaActivos.trim() ? { q: busquedaActivos.trim() } : {}),
        },
      });
      return data.data;
    },
    enabled: activeTab === 'activos',
  });

  const usuariosQuery = useUsuariosAdmin(activeTab === 'usuarios', {
    pagina: paginaUsuarios,
    limite: LIMITE_POR_PAGINA,
    q: busquedaUsuario || undefined,
  });

  const handleBuscarUsuarios = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusquedaUsuario(busquedaUsuarioInput.trim());
    setPaginaUsuarios(1);
  };

  const reportesQuery = useQuery({
    queryKey: ['admin', 'reportes', paginaReportes],
    queryFn: async () => {
      const { data } = await apiClient.get<
        ApiSuccessResponse<ListadoPaginadoDTO<ReporteModeracionDTO>>
      >('/moderacion/reportes', {
        params: { pagina: paginaReportes, limite: LIMITE_POR_PAGINA },
      });
      return data.data;
    },
    enabled: activeTab === 'reportes',
  });

  const pendientesItems = verificacionesQuery.data?.items ?? [];
  const pendientesPaginacion = verificacionesQuery.data?.paginacion;

  const pendientesFiltrados = useMemo(() => {
    const query = busqueda.trim().toLowerCase();
    return pendientesItems.filter((item) => {
      const nombreNegocio = item.nombreNegocio.toLowerCase();
      const notas = (item.notasSolicitante ?? '').toLowerCase();
      return !query || nombreNegocio.includes(query) || notas.includes(query);
    });
  }, [pendientesItems, busqueda]);

  const rubrosDisponibles = ['Todos los rubros'];

  const usuariosItems = usuariosQuery.data?.items ?? [];
  const usuariosPaginacion = usuariosQuery.data?.paginacion;

  const reportesItems = reportesQuery.data?.items ?? [];
  const reportesPaginacion = reportesQuery.data?.paginacion;

  return (
    <main className="min-h-[70vh] bg-white px-4 py-10 sm:px-6 lg:py-12">
      <div className="mx-auto w-full max-w-6xl space-y-10">
        <header className="space-y-2 text-center">
          <p className="text-xs font-semibold text-primary">Panel de moderación</p>
          <h1 className="font-display text-4xl font-bold tracking-tight text-ink sm:text-5xl">
            Hola, {nombre || (rol === 'admin' ? 'Admin' : 'Moderador')}
          </h1>
          <p className="mx-auto max-w-xl text-sm text-muted sm:text-base">
            Revisá altas de negocios, gestioná usuarios y mantené la guía al día.
          </p>

        </header>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[220px_1fr] lg:items-start">
          <aside className="flex flex-col">
            <nav aria-label="Secciones del panel de administración" className="space-y-1">
              {getAllowedTabs(rol).map((id) => {
                const { label, icon: Icon } = SIDEBAR_ITEMS[id];
                const isActive = activeTab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setActiveTab(id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={cn(
                      'flex w-full items-center gap-3 rounded-[10px] px-3.5 py-2.5 text-left text-sm transition-colors',
                      isActive
                        ? 'bg-primary/8 font-semibold text-primary'
                        : 'font-medium text-ink-soft hover:bg-surface-faint hover:text-ink',
                    )}
                  >
                    <Icon
                      className={cn('h-4 w-4 shrink-0', isActive ? 'text-primary' : 'text-ink')}
                    />
                    <span>{label}</span>
                  </button>
                );
              })}
            </nav>
          </aside>

          <section className="min-w-0">
            {activeTab === 'revision' && <NegociosRevisionTab />}

            {activeTab === 'farmacias' && <FarmaciasAdminTab />}

            {activeTab === 'pendientes' && (
              <div className="space-y-4">
                <h2 className="text-sm font-semibold text-ink">
                  Verificaciones pendientes de aprobación (
                  {pendientesPaginacion?.total ?? pendientesFiltrados.length})
                </h2>

                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <div className="relative w-full sm:max-w-xs">
                    <Search
                      className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={busqueda}
                      onChange={(e) => setBusqueda(e.target.value)}
                      placeholder="Buscar negocio..."
                      aria-label="Buscar negocio"
                      className="w-full rounded-input border border-hairline bg-white py-2 pl-10 pr-3 text-sm text-ink placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    />
                  </div>

                  <div className="relative w-full sm:w-48">
                    <select
                      value={rubro}
                      onChange={(e) => setRubro(e.target.value)}
                      aria-label="Filtrar por rubro"
                      className="w-full appearance-none rounded-input border border-hairline bg-white py-2 pl-3.5 pr-9 text-sm font-medium text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    >
                      {rubrosDisponibles.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
                      aria-hidden="true"
                    />
                  </div>
                </div>

                {verificacionesQuery.isPending ? (
                  <ListRowSkeleton count={5} label="Cargando solicitudes pendientes" />
                ) : verificacionesQuery.isError ? (
                  <div
                    role="alert"
                    className="space-y-3 rounded-card border border-hairline bg-surface-faint px-6 py-10 text-center"
                  >
                    <p className="text-sm font-medium text-ink">
                      No pudimos cargar las solicitudes pendientes.
                    </p>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => verificacionesQuery.refetch()}
                    >
                      Reintentar
                    </Button>
                  </div>
                ) : pendientesFiltrados.length === 0 ? (
                  <div className="rounded-card border border-hairline bg-surface-faint px-6 py-10 text-center">
                    <p className="text-sm font-medium text-ink">
                      Todavía no hay negocios pendientes de aprobación.
                    </p>
                    <p className="mt-1 text-xs text-muted">
                      Cuando un comerciante envíe una solicitud, aparecerá acá para que la revises.
                    </p>
                  </div>
                ) : (
                  <>
                    <ScrollableList>
                      {pendientesFiltrados.map((item) => (
                        <div
                          key={item.id}
                          className="flex flex-col gap-3 rounded-card border border-hairline bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
                        >
                          <div className="min-w-0">
                            <h3 className="truncate text-sm font-semibold text-ink">
                              {item.nombreNegocio}
                            </h3>
                            <p className="mt-0.5 text-xs text-muted">
                              {item.notasSolicitante || 'Solicitud de verificación pendiente'}
                            </p>
                          </div>

                          <div className="flex shrink-0 items-center gap-2.5">
                              <Button
                                type="button"
                                size="sm"
                                disabled={resolverVerificacionMutation.isPending}
                                onClick={() =>
                                  resolverVerificacionMutation.mutate({ id: item.id, aprobar: true })
                                }
                              >
                                Aprobar
                              </Button>
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                disabled={resolverVerificacionMutation.isPending}
                                onClick={() => {
                                  setSolicitudARechazar(item);
                                  setMotivoRechazo('');
                                  setMotivoError(null);
                                }}
                                className="border-red-300 text-red-600 hover:border-red-400 hover:bg-red-50"
                              >
                                Rechazar
                              </Button>
                            </div>
                          </div>
                      ))}
                    </ScrollableList>

                    {pendientesPaginacion && (
                      <Pagination
                        pagina={pendientesPaginacion.pagina}
                        totalPaginas={pendientesPaginacion.totalPaginas}
                        total={pendientesPaginacion.total}
                        limite={pendientesPaginacion.limite}
                        onPageChange={setPaginaPendientes}
                      />
                    )}
                  </>
                )}
              </div>
            )}

            {activeTab === 'activos' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-sm font-semibold text-ink">
                    Negocios activos (
                    {negociosActivosQuery.data?.paginacion.total ??
                      negociosActivosQuery.data?.items.length ??
                      0}
                    )
                  </h2>
                  <Button type="button" size="sm" onClick={() => setComercioModalPropietarioId('')}>
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    Crear comercio
                  </Button>
                </div>

                <div className="relative w-full sm:max-w-xs">
                  <Search
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={busquedaActivos}
                    onChange={(e) => {
                      setBusquedaActivos(e.target.value);
                      setPaginaActivos(1);
                    }}
                    placeholder="Buscar comercio o propietario..."
                    aria-label="Buscar negocios activos"
                    className="w-full rounded-input border border-hairline bg-white py-2 pl-10 pr-3 text-sm text-ink placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  />
                </div>

                {negociosActivosQuery.isPending ? (
                  <ListRowSkeleton count={5} label="Cargando negocios activos" />
                ) : negociosActivosQuery.isError ? (
                  <div
                    role="alert"
                    className="space-y-3 rounded-card border border-hairline bg-surface-faint px-6 py-10 text-center"
                  >
                    <p className="text-sm font-medium text-ink">
                      No pudimos cargar los negocios activos.
                    </p>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => negociosActivosQuery.refetch()}
                    >
                      Reintentar
                    </Button>
                  </div>
                ) : (negociosActivosQuery.data?.items ?? []).length === 0 ? (
                  <div className="rounded-card border border-hairline bg-surface-faint px-6 py-10 text-center">
                    <p className="text-sm font-medium text-ink">
                      Todavía no hay negocios activos registrados.
                    </p>
                  </div>
                ) : (
                  <>
                    <ScrollableList>
                      {(negociosActivosQuery.data?.items ?? []).map((negocio) => (
                        <div
                          key={negocio.id}
                          className="flex flex-col gap-3 rounded-card border border-hairline bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
                        >
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="truncate text-sm font-semibold text-ink">
                                {negocio.nombreComercial}
                              </h3>
                              {negocio.verificacion === 'aprobada' && (
                                <span className="rounded-chip bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-success">
                                  Verificado
                                </span>
                              )}
                            </div>
                            <p className="mt-0.5 truncate text-xs text-muted">
                              {negocio.rubroNombre} · Propietario: {negocio.propietarioNombre} (
                              {negocio.propietarioEmail})
                            </p>
                          </div>

                          <div className="flex shrink-0 items-center gap-2">
                            <Button asChild variant="outline" size="sm">
                              <Link href={`/comercio/${negocio.slug}`}>Ver ficha</Link>
                            </Button>
                          </div>
                        </div>
                      ))}
                    </ScrollableList>

                    {negociosActivosQuery.data?.paginacion && (
                      <Pagination
                        pagina={negociosActivosQuery.data.paginacion.pagina}
                        totalPaginas={negociosActivosQuery.data.paginacion.totalPaginas}
                        total={negociosActivosQuery.data.paginacion.total}
                        limite={negociosActivosQuery.data.paginacion.limite}
                        onPageChange={setPaginaActivos}
                      />
                    )}
                  </>
                )}
              </div>
            )}

            {activeTab === 'usuarios' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-sm font-semibold text-ink">
                      Usuarios ({usuariosPaginacion?.total ?? usuariosItems.length})
                    </h2>
                    <p className="mt-0.5 text-xs text-muted">
                      Listado de usuarios registrados (máximo 10 por página). Podés crear nuevos
                      comerciantes o asignarles un comercio.
                    </p>
                  </div>

                  <Button
                    type="button"
                    size="sm"
                    onClick={() => setMostrarCrearUsuario(true)}
                  >
                    <UserPlus className="h-4 w-4" aria-hidden="true" />
                    Crear usuario
                  </Button>
                </div>

                <form
                  onSubmit={handleBuscarUsuarios}
                  className="flex w-full flex-col gap-2 sm:max-w-md sm:flex-row sm:items-center"
                >
                  <div className="relative flex-1">
                    <Search
                      className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={busquedaUsuarioInput}
                      onChange={(e) => setBusquedaUsuarioInput(e.target.value)}
                      placeholder="Buscar por nombre o correo..."
                      aria-label="Buscar usuarios"
                      className="w-full rounded-input border border-hairline bg-white py-2 pl-10 pr-3 text-sm text-ink placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    />
                  </div>
                  <Button type="submit" variant="outline" size="sm">
                    Buscar
                  </Button>
                </form>

                {usuariosQuery.isPending ? (
                  <ListRowSkeleton count={5} label="Cargando usuarios" />
                ) : usuariosQuery.isError ? (
                  <div
                    role="alert"
                    className="space-y-3 rounded-card border border-hairline bg-surface-faint px-6 py-10 text-center"
                  >
                    <p className="text-sm font-medium text-ink">
                      No pudimos cargar el listado de usuarios.
                    </p>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => usuariosQuery.refetch()}
                    >
                      Reintentar
                    </Button>
                  </div>
                ) : usuariosItems.length === 0 ? (
                  <div className="rounded-card border border-hairline bg-surface-faint px-6 py-10 text-center">
                    <p className="text-sm font-medium text-ink">
                      Todavía no hay usuarios registrados con ese criterio.
                    </p>
                  </div>
                ) : (
                  <>
                    <ScrollableList>
                      {usuariosItems.map((usuario) => (
                        <div
                          key={usuario.id}
                          className="flex flex-col gap-3 rounded-card border border-hairline bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
                        >
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="truncate text-sm font-semibold text-ink">
                                {usuario.nombre}
                              </h3>
                              <span className="rounded-chip bg-cream px-2 py-0.5 text-[11px] font-semibold capitalize text-primary">
                                {usuario.rol}
                              </span>
                              {!usuario.activo && (
                                <span className="rounded-chip bg-red-50 px-2 py-0.5 text-[11px] font-semibold text-red-700">
                                  Inactivo
                                </span>
                              )}
                            </div>
                            <p className="mt-0.5 truncate text-xs text-muted">
                              {usuario.email} · {usuario.negociosCount}{' '}
                              {usuario.negociosCount === 1 ? 'comercio' : 'comercios'}
                            </p>
                          </div>

                          <div className="flex flex-wrap shrink-0 items-center gap-2">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => setUsuarioAResetear(usuario)}
                            >
                              <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
                              Generar contraseña temporal
                            </Button>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => setComercioModalPropietarioId(usuario.id)}
                            >
                              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                              Crear comercio
                            </Button>
                          </div>
                        </div>
                      ))}
                    </ScrollableList>

                    {usuariosPaginacion && (
                      <Pagination
                        pagina={usuariosPaginacion.pagina}
                        totalPaginas={usuariosPaginacion.totalPaginas}
                        total={usuariosPaginacion.total}
                        limite={usuariosPaginacion.limite}
                        onPageChange={setPaginaUsuarios}
                      />
                    )}
                  </>
                )}
              </div>
            )}

            {activeTab === 'reportes' && (
              <div className="space-y-4">
                <h2 className="text-sm font-semibold text-ink">
                  Reportes ({reportesPaginacion?.total ?? reportesItems.length})
                </h2>

                {reportesQuery.isPending ? (
                  <ListRowSkeleton count={5} label="Cargando reportes" />
                ) : reportesQuery.isError ? (
                  <div
                    role="alert"
                    className="space-y-3 rounded-card border border-hairline bg-surface-faint px-6 py-10 text-center"
                  >
                    <p className="text-sm font-medium text-ink">
                      No pudimos cargar los reportes.
                    </p>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => reportesQuery.refetch()}
                    >
                      Reintentar
                    </Button>
                  </div>
                ) : reportesItems.length === 0 ? (
                  <div className="rounded-card border border-hairline bg-surface-faint px-6 py-12 text-center">
                    <ShieldCheck className="mx-auto h-7 w-7 text-primary" aria-hidden="true" />
                    <h3 className="mt-3 font-display text-lg font-semibold text-ink">
                      Todavía no hay reportes pendientes
                    </h3>
                    <p className="mt-1 text-xs text-muted">
                      Cuando algún vecino reporte un comercio o reseña, lo vas a poder revisar desde
                      acá.
                    </p>
                  </div>
                ) : (
                  <>
                    <ScrollableList>
                      {reportesItems.map((reporte) => (
                        <div
                          key={reporte.id}
                          className="rounded-card border border-hairline bg-white px-5 py-4"
                        >
                          <p className="text-sm font-semibold text-ink">
                            {reporte.motivo || 'Reporte de moderación'}
                          </p>
                          {reporte.detalle && (
                            <p className="mt-1 text-xs text-muted">{reporte.detalle}</p>
                          )}
                        </div>
                      ))}
                    </ScrollableList>

                    {reportesPaginacion && (
                      <Pagination
                        pagina={reportesPaginacion.pagina}
                        totalPaginas={reportesPaginacion.totalPaginas}
                        total={reportesPaginacion.total}
                        limite={reportesPaginacion.limite}
                        onPageChange={setPaginaReportes}
                      />
                    )}
                  </>
                )}
              </div>
            )}
          </section>
        </div>
      </div>

      <ResponsiveModal
        open={mostrarCrearUsuario}
        onOpenChange={setMostrarCrearUsuario}
        title="Nuevo usuario comerciante"
        description="Creá una cuenta de comerciante con contraseña inicial para que luego pueda gestionar su comercio."
      >
        <CrearComercianteForm />
      </ResponsiveModal>

      <ResponsiveModal
        open={comercioModalPropietarioId !== null}
        onOpenChange={(open) => {
          if (!open) setComercioModalPropietarioId(null);
        }}
        title="Nuevo comercio"
        description="Completá los datos del comercio y asignalo a un usuario propietario."
        contentClassName="sm:max-w-xl"
      >
        <NegocioForm
          key={comercioModalPropietarioId ?? 'closed'}
          initialPropietarioId={comercioModalPropietarioId || undefined}
          onSuccess={() => setComercioModalPropietarioId(null)}
          onCancel={() => setComercioModalPropietarioId(null)}
        />
      </ResponsiveModal>

      <Dialog
        open={Boolean(solicitudARechazar)}
        onOpenChange={(open) => {
          if (!open && !resolverVerificacionMutation.isPending) {
            setSolicitudARechazar(null);
            setMotivoRechazo('');
            setMotivoError(null);
          }
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display text-xl text-ink">
              Rechazar solicitud
            </DialogTitle>
            <DialogDescription className="text-sm text-muted">
              Indicá el motivo del rechazo para{' '}
              <span className="font-semibold text-ink">
                {solicitudARechazar?.nombreNegocio}
              </span>
              .
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-2">
            <label htmlFor="motivo-rechazo" className="text-xs font-medium text-muted">
              Motivo del rechazo
            </label>
            <textarea
              id="motivo-rechazo"
              rows={3}
              maxLength={500}
              value={motivoRechazo}
              onChange={(e) => {
                setMotivoRechazo(e.target.value);
                if (motivoError) setMotivoError(null);
              }}
              placeholder="Ej: Falta adjuntar comprobante legible o la dirección no coincide."
              disabled={resolverVerificacionMutation.isPending}
              className="w-full resize-y rounded-input border border-hairline bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-50"
            />
            {motivoError && (
              <p role="alert" className="text-xs font-medium text-red-600">
                {motivoError}
              </p>
            )}
          </div>

          <DialogFooter className="gap-2 sm:gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={resolverVerificacionMutation.isPending}
              onClick={() => setSolicitudARechazar(null)}
            >
              Cancelar
            </Button>
            <Button
              type="button"
              size="sm"
              disabled={resolverVerificacionMutation.isPending}
              onClick={handleConfirmarRechazo}
              className="bg-red-600 text-white hover:bg-red-700"
            >
              {resolverVerificacionMutation.isPending ? 'Rechazando...' : 'Confirmar rechazo'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(usuarioAResetear)}
        onOpenChange={(open) => {
          if (!open && !resetPasswordMutation.isPending) {
            setUsuarioAResetear(null);
          }
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display text-xl text-ink">
              ¿Generar contraseña temporal?
            </DialogTitle>
            <DialogDescription className="text-sm text-muted">
              Se generará una nueva contraseña temporal para{' '}
              <span className="font-semibold text-ink">{usuarioAResetear?.nombre}</span> (
              {usuarioAResetear?.email}), se cerrarán sus sesiones activas y deberá cambiarla al
              volver a ingresar.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter className="gap-2 sm:gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={resetPasswordMutation.isPending}
              onClick={() => setUsuarioAResetear(null)}
            >
              Cancelar
            </Button>
            <Button
              type="button"
              size="sm"
              disabled={resetPasswordMutation.isPending}
              onClick={handleConfirmarResetPassword}
            >
              {resetPasswordMutation.isPending ? 'Generando...' : 'Generar contraseña'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <CredencialesModal
        credenciales={credencialesReset}
        variant="reset"
        onClose={() => setCredencialesReset(null)}
      />
    </main>
  );
}
