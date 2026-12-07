'use client';

import dynamic from 'next/dynamic';
import { ListRowSkeleton } from '@/components/ui/skeleton';
import { useSession } from '@/lib/auth-client';
import { useAuthStore } from '@/core/store/auth.store';
import type { AdminTab } from '@/features/admin/presentation/components/AdminDashboardView';

const AdminDashboardView = dynamic(
  () =>
    import('@/features/admin/presentation/components/AdminDashboardView').then(
      (mod) => mod.AdminDashboardView,
    ),
  {
    loading: () => (
      <main className="min-h-[70vh] bg-white px-4 py-10 sm:px-6 lg:py-12">
        <div className="mx-auto w-full max-w-6xl space-y-8">
          <ListRowSkeleton count={5} label="Cargando panel de administración" />
        </div>
      </main>
    ),
  },
);

const MisNegocios = dynamic(
  () =>
    import('../components/mis-negocios').then((mod) => mod.MisNegocios),
  {
    loading: () => <ListRowSkeleton count={3} label="Cargando tus negocios" />,
  },
);

interface DashboardPageProps {
  initialTab?: AdminTab;
}

/**
 * Panel unificado:
 * - moderador: Panel de moderación (sin gestión de usuarios ni negocios propios).
 * - admin: Panel de moderación, alta de usuarios/comercios y sus propios negocios.
 * - comerciante: Sus comercios y oficios (1:N).
 */
export function DashboardPage({ initialTab }: DashboardPageProps) {
  const { data: sesion } = useSession();
  const storeUser = useAuthStore((state) => state.user);

  const role = (sesion?.user as { role?: string | null } | undefined)?.role ?? storeUser?.rol;
  const nombre = sesion?.user.name?.split(' ')[0] ?? storeUser?.nombre;

  if (role === 'admin' || role === 'moderador') {
    return <AdminDashboardView nombre={nombre} initialTab={initialTab} rol={role} />;
  }

  return (
    <main className="min-h-[70vh] bg-cream-light px-4 py-12 sm:px-6">
      <div className="mx-auto w-full max-w-6xl space-y-8">
        <header className="space-y-2">
          <span className="inline-block rounded-chip bg-cream px-2.5 py-1.5 text-[11px] font-semibold text-primary">
            Panel de comerciante
          </span>
          <h1 className="font-display text-3xl font-bold text-ink">
            {nombre ? `Hola, ${nombre}` : 'Mis negocios'}
          </h1>
          <p className="text-sm text-ink-soft">
            Administrá tus comercios y oficios: lo que cargues acá es lo que ven los vecinos.
          </p>
        </header>

        <MisNegocios />
      </div>
    </main>
  );
}
