import type { MetricaEditorial } from '../../domain/constants/institucional.content';
import { CtaComerciantesBanner } from '../components/cta-comerciantes-banner';
import { FaqSection } from '../components/faq-section';
import { MetricasComunidad } from '../components/metricas-comunidad';
import { NosotrosHero } from '../components/nosotros-hero';
import { PilaresInstitucionales } from '../components/pilares-institucionales';

interface QuienesSomosPageProps {
  metricas?: readonly MetricaEditorial[];
  fechaActualizacion?: string;
}

export function QuienesSomosPage({ metricas, fechaActualizacion }: QuienesSomosPageProps) {
  return (
    <main className="bg-white">
      <div className="mx-auto max-w-7xl space-y-16 px-4 py-14 sm:px-8 lg:px-12">
        <NosotrosHero />
        <PilaresInstitucionales />
        <MetricasComunidad metricas={metricas} fechaActualizacion={fechaActualizacion} />
        <FaqSection />
        <CtaComerciantesBanner />
      </div>
    </main>
  );
}
