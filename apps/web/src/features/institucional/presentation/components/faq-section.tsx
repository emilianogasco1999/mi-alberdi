import {
  FAQ_HEADER,
  PREGUNTAS_FRECUENTES,
  type PreguntaFrecuente,
} from '../../domain/constants/institucional.content';
import { FaqAccordion } from './faq-accordion';

interface FaqSectionProps {
  items?: readonly PreguntaFrecuente[];
  id?: string;
}

export function FaqSection({
  items = PREGUNTAS_FRECUENTES,
  id = 'preguntas-frecuentes',
}: FaqSectionProps) {
  return (
    <section id={id} aria-labelledby="faq-titulo" className="scroll-mt-24 space-y-6">
      <div className="space-y-1">
        <h2
          id="faq-titulo"
          className="font-display text-[30px] font-bold leading-[1.2] text-ink"
        >
          {FAQ_HEADER.titulo}
        </h2>
        <p className="text-xs font-medium leading-[1.2] text-muted">{FAQ_HEADER.bajada}</p>
      </div>

      <FaqAccordion items={items} />
    </section>
  );
}
