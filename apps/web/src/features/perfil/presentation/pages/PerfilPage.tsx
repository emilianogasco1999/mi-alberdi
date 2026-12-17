'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { AlertCircle } from 'lucide-react';
import { useAuthStore } from '@/core/store/auth.store';
import { useAuthHydrated } from '@/core/store/useAuthHydrated';
import { Breadcrumb } from '@/components/ui/breadcrumb';
import { Button } from '@/components/ui/button';
import { usePerfil } from '../hooks/usePerfil';
import { PerfilForm } from '../components/PerfilForm';
import { PerfilHeader } from '../components/PerfilHeader';
import { CambiarContrasenaForm } from '../components/CambiarContrasenaForm';

export function PerfilPage() {
  const router = useRouter();
  const hydrated = useAuthHydrated();
  const user = useAuthStore((state) => state.user);

  useEffect(() => {
    if (hydrated && !user) {
      router.replace('/login?returnUrl=/perfil');
    }
  }, [hydrated, user, router]);

  const { data: perfil, isPending, isError, refetch } = usePerfil(Boolean(hydrated && user));

  if (!hydrated || !user || isPending) {
    return (
      <section className="min-h-[calc(100vh-14rem)] bg-surface-faint px-4 py-10 sm:px-6">
        <div className="mx-auto max-w-4xl space-y-6">
          <div className="h-4 w-28 animate-pulse rounded bg-hairline" />
          <div className="h-28 animate-pulse rounded-panel border border-hairline bg-white" />
          <div className="h-96 max-w-xl animate-pulse rounded-panel border border-hairline bg-white" />
        </div>
      </section>
    );
  }

  if (isError || !perfil) {
    return (
      <section className="min-h-[calc(100vh-14rem)] bg-surface-faint px-4 py-10 sm:px-6">
        <div className="mx-auto max-w-xl rounded-panel border border-hairline bg-white p-8 text-center">
          <AlertCircle className="mx-auto h-8 w-8 text-red-600" aria-hidden="true" />
          <h1 className="mt-3 font-display text-xl font-bold text-ink">
            No pudimos cargar tu perfil
          </h1>
          <p className="mt-1 text-sm text-muted">
            Ocurrió un problema al consultar tus datos. Intentá nuevamente.
          </p>
          <Button type="button" variant="outline" className="mt-5" onClick={() => void refetch()}>
            Reintentar
          </Button>
        </div>
      </section>
    );
  }

  return (
    <section className="min-h-[calc(100vh-14rem)] bg-surface-faint px-4 py-8 sm:px-6 sm:py-10">
      <div className="mx-auto max-w-4xl space-y-6">
        <Breadcrumb items={[{ label: 'Inicio', href: '/' }, { label: 'Mi Perfil' }]} />
        <PerfilHeader perfil={perfil} />
        <PerfilForm perfil={perfil} />
        <CambiarContrasenaForm />
      </div>
    </section>
  );
}
