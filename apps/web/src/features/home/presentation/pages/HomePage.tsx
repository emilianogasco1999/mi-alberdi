import { Suspense } from 'react';
import { BarraBusqueda } from '@/features/buscador/presentation/components/barra-busqueda';
import {
  GrillaSkeleton,
  ResultadosNegocios,
} from '@/features/buscador/presentation/components/resultados-negocios';
import { ContactoSection } from '../components/contacto-section';
import { CtaFinalBanner } from '../components/cta-final-banner';
import { EmergenciasBarriales } from '../components/emergencias-barriales';
import { FarmaciaTurnoBanner } from '../components/farmacia-turno-banner';
// Oculto temporalmente hasta contar con datos reales de negocios destacados.
// import { NegociosDestacados } from '../components/negocios-destacados';
import { SobreMiAlberdiSection } from '../components/sobre-mi-alberdi-section';
import { TestimoniosSection } from '../components/testimonios-section';

export function HomePage() {
  return (
    <main>
      <section aria-labelledby="hero-titulo" className="bg-cream-light">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:py-20">
          <div className="mx-auto max-w-3xl space-y-5 text-center sm:space-y-6">
            <h1
              id="hero-titulo"
              className="font-display text-[clamp(2.25rem,5vw,3.75rem)] font-bold leading-[1.15] text-ink"
            >
              Todo lo que buscás en Alberdi
            </h1>

            <p className="mx-auto max-w-2xl text-base text-muted sm:text-lg">
              Encontrá comercios, servicios, profesionales, promociones y farmacias de turno de Juan
              Bautista Alberdi al instante.
            </p>

            <div className="pt-1 text-left sm:pt-2">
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

            <p className="text-xs text-muted">
              <strong className="font-semibold text-ink">
                Decenas de comercios y servicios locales
              </strong>{' '}
              conectados con los vecinos de Alberdi
            </p>
          </div>
        </div>
      </section>

      {/* Sección oculta temporalmente hasta contar con datos reales de negocios destacados. */}
      {/* <NegociosDestacados /> */}

      <section
        id="rubros"
        aria-labelledby="explorar-titulo"
        className="mx-auto max-w-6xl scroll-mt-20 px-4 py-10 sm:px-6 sm:py-12"
      >
        <div className="mb-6 flex flex-col gap-1">
          <h2
            id="explorar-titulo"
            className="font-display text-2xl font-bold leading-[1.2] text-ink sm:text-[30px]"
          >
            Explorar Negocios en Alberdi
          </h2>
          <p className="text-sm text-muted">
            Comercios y prestadores locales ordenados para vos
          </p>
        </div>

        <Suspense fallback={<GrillaSkeleton cantidad={6} />}>
          <ResultadosNegocios modo="home" />
        </Suspense>
      </section>

      <div className="border-t border-hairline bg-surface-faint">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <EmergenciasBarriales />
        </div>
      </div>

      <FarmaciaTurnoBanner />

      <ContactoSection />

      <TestimoniosSection />

      <SobreMiAlberdiSection />

      <CtaFinalBanner />
    </main>
  );
}
