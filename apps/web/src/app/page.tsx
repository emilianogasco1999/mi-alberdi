import { Suspense } from 'react';
import { MapPin } from 'lucide-react';
import { BarraBusqueda } from '@/features/buscador/presentation/components/barra-busqueda';
import {
  GrillaSkeleton,
  ResultadosNegocios,
} from '@/features/buscador/presentation/components/resultados-negocios';
import { EmergenciasBarriales } from '@/features/home/components/emergencias-barriales';

export default function HomePage() {
  return (
    <main>
      <section aria-labelledby="hero-titulo" className="bg-cream-light">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
          <div className="mx-auto max-w-3xl space-y-6 text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-cream px-3.5 py-1 text-xs font-semibold text-primary">
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
              Juan Bautista Alberdi, Tucumán
            </span>

            <h1
              id="hero-titulo"
              className="font-display text-5xl font-bold leading-tight text-ink sm:text-6xl"
            >
              Mi Alberdi
            </h1>

            <p className="mx-auto max-w-2xl text-lg text-muted">
              La guía digital de nuestra ciudad: comercios, oficios, profesionales y emprendimientos
              con contacto directo por WhatsApp y sin comisiones.
            </p>

            <div className="pt-2 text-left">
              <Suspense
                fallback={
                  <div
                    aria-hidden="true"
                    className="h-[57px] rounded-full border border-hairline bg-white"
                  />
                }
              >
                <BarraBusqueda />
              </Suspense>
            </div>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="explorar-titulo"
        className="mx-auto max-w-6xl px-4 py-12 sm:px-6"
      >
        <h2 id="explorar-titulo" className="mb-6 font-display text-3xl font-bold text-ink">
          Explorar negocios
        </h2>
        <Suspense fallback={<GrillaSkeleton />}>
          <ResultadosNegocios />
        </Suspense>
      </section>

      <div className="bg-surface-faint">
        <div className="mx-auto max-w-6xl px-4 pb-14 sm:px-6">
          <EmergenciasBarriales />
        </div>

        <EmergenciasBarriales />
      </div>
    </main>
  );
}
