'use client';

import { useSession } from '@/lib/auth-client';
import { MisNegocios } from '../components/mis-negocios';

/** Merchant home: the businesses owned by the logged-in user (1:N). */
export function DashboardPage() {
  const { data: sesion } = useSession();
  const nombre = sesion?.user.name?.split(' ')[0];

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
