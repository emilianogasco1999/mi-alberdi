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
      <section className="min-h-[calc(100vh-14rem)] bg-surface-faint px-4 py-8 sm:px-6 sm:py-12 lg:px-12">
        <div className="mx-auto max-w-[1040px] space-y-6">
          <div className="h-4 w-28 animate-pulse rounded bg-hairline" />

          <div className="flex items-center gap-5 rounded-panel border border-hairline bg-white p-6">
            <div className="h-16 w-16 shrink-0 animate-pulse rounded-full bg-hairline" />
            <div className="w-full max-w-sm space-y-2.5">
              <div className="h-6 w-3/4 animate-pulse rounded bg-hairline" />
              <div className="h-4 w-1/2 animate-pulse rounded bg-hairline" />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="space-y-4 rounded-panel border border-hairline bg-white px-6 py-7">
              <div className="space-y-2">
                <div className="h-6 w-40 animate-pulse rounded bg-hairline" />
                <div className="h-3.5 w-64 animate-pulse rounded bg-hairline" />
              </div>
              <div className="space-y-4 pt-2">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="space-y-1.5">
                    <div className="h-3 w-28 animate-pulse rounded bg-hairline" />
                    <div className="h-11 animate-pulse rounded-input bg-surface-soft" />
                  </div>
                ))}
              </div>
              <div className="h-11 animate-pulse rounded-full bg-hairline" />
            </div>

            <div className="space-y-4 rounded-panel border border-hairline bg-white px-6 py-7">
              <div className="space-y-2">
                <div className="h-6 w-44 animate-pulse rounded bg-hairline" />
                <div className="h-3.5 w-64 animate-pulse rounded bg-hairline" />
              </div>
              <div className="space-y-4 pt-2">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="space-y-1.5">
                    <div className="h-3 w-32 animate-pulse rounded bg-hairline" />
                    <div className="h-11 animate-pulse rounded-input bg-surface-soft" />
                  </div>
                ))}
              </div>
              <div className="h-11 animate-pulse rounded-full bg-hairline" />
            </div>
          </div>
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
    <section className="min-h-[calc(100vh-14rem)] bg-surface-faint px-4 py-8 sm:px-6 sm:py-12 lg:px-12">
      <div className="mx-auto max-w-[1040px] space-y-6">
        <Breadcrumb items={[{ label: 'Inicio', href: '/' }, { label: 'Mi Perfil' }]} />
        <PerfilHeader perfil={perfil} />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <PerfilForm perfil={perfil} />
          <CambiarContrasenaForm />
        </div>
      </div>
    </section>
  );
}
