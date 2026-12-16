import { Suspense } from 'react';
import { ROUTES } from '@/core/config/routes';
import { Breadcrumb } from '@/components/ui/breadcrumb';
import { BarraBusqueda } from '../components/barra-busqueda';
import { GrillaSkeleton, ResultadosNegocios } from '../components/resultados-negocios';

export function NegociosPage() {
  return (
    <main className="min-h-[70vh] bg-white px-4 py-8 sm:px-6 lg:py-10">
      <div className="mx-auto w-full max-w-6xl space-y-8">
        <Breadcrumb items={[{ label: 'Inicio', href: ROUTES.home }, { label: 'Negocios' }]} />

        <header className="space-y-3 text-center">
          <p className="text-xs font-semibold text-primary">Directorio de negocios</p>
          <h1 className="font-display text-4xl font-bold tracking-tight text-ink sm:text-5xl">
            Explorá los negocios de Alberdi
          </h1>
          <p className="mx-auto max-w-xl text-sm text-muted sm:text-base">
            Filtrá por rubro y encontrá justo lo que necesitás, cerca tuyo.
          </p>
        </header>

        <Suspense
          fallback={
            <div
              aria-hidden="true"
              className="mx-auto h-14.25 max-w-225 rounded-full border border-hairline bg-white"
            />
          }
        >
          <BarraBusqueda />
        </Suspense>

        <section aria-label="Listado de negocios">
          <Suspense fallback={<GrillaSkeleton />}>
            <ResultadosNegocios modo="completo" />
          </Suspense>
        </section>
      </div>
    </main>
  );
}
