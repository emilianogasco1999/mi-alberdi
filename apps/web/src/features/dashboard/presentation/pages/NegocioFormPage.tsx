'use client';

import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { FormSkeleton } from '@/components/ui/skeleton';
import { useAuthStore } from '@/core/store/auth.store';
import { useMisNegocios } from '../hooks/use-negocios-gestion';
import { NegocioForm } from '../components/negocio-form';

interface NegocioFormPageProps {
  /** Present on the edit route; absent on the create route. */
  negocioId?: string;
  /** Optional owner ID pre-selected when an admin creates a business. */
  initialPropietarioId?: string;
}

function Cascara({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  const rol = useAuthStore((state) => state.user?.rol);
  const esVecino = rol === 'vecino';
  const rutaVolver = esVecino ? '/' : '/dashboard';
  const textoVolver = esVecino ? 'Volver al inicio' : 'Volver a mis negocios';

  return (
    <main className="min-h-[70vh] bg-cream-light px-4 py-12 sm:px-6">
      <div className="mx-auto w-full max-w-2xl space-y-6">
        <header className="space-y-2">
          <Link
            href={rutaVolver}
            className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            {textoVolver}
          </Link>
          <h1 className="font-display text-3xl font-bold text-ink">{titulo}</h1>
        </header>
        <section className="rounded-panel border border-hairline bg-white p-6 sm:p-8">
          {children}
        </section>
      </div>
    </main>
  );
}

export function NegocioFormPage({ negocioId, initialPropietarioId }: NegocioFormPageProps) {
  const consulta = useMisNegocios();

  if (!negocioId) {
    return (
      <Cascara titulo="Agregar nuevo comercio">
        <NegocioForm initialPropietarioId={initialPropietarioId} />
      </Cascara>
    );
  }

  if (consulta.isPending) {
    return (
      <Cascara titulo="Editar negocio">
        <FormSkeleton label="Cargando tu negocio" />
      </Cascara>
    );
  }

  // The list only contains businesses owned by the user, so a foreign or unknown id is "not found".
  const negocio = consulta.data?.find((item) => item.id === negocioId);

  if (consulta.isError || !negocio) {
    return (
      <Cascara titulo="No encontramos ese negocio">
        <p className="text-sm text-muted">
          El negocio no existe o no es tuyo. Volvé a tu panel para elegir uno de la lista.
        </p>
      </Cascara>
    );
  }

  return (
    <Cascara titulo={`Editar ${negocio.nombreComercial}`}>
      <NegocioForm negocio={negocio} />
    </Cascara>
  );
}
