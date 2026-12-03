import { ChevronRight } from 'lucide-react';
import type { PreguntaFrecuente } from '../../domain/constants/institucional.content';

interface FaqAccordionProps {
  items: readonly PreguntaFrecuente[];
  defaultOpenFirst?: boolean;
}

export function FaqAccordion({ items, defaultOpenFirst = true }: FaqAccordionProps) {
  return (
    <div className="space-y-4">
      {items.map(({ id, pregunta, respuesta }, index) => (
        <details
          key={id}
          open={defaultOpenFirst && index === 0}
          className="group rounded-card border border-hairline bg-white"
        >
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-base leading-[1.2] text-ink marker:hidden transition-colors hover:bg-surface-faint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary [&::-webkit-details-marker]:hidden">
            <span>{pregunta}</span>
            <ChevronRight
              className="h-5 w-5 shrink-0 text-ink transition-transform duration-200 group-open:rotate-90"
              aria-hidden="true"
            />
          </summary>
          <p className="px-5 pb-4 text-sm leading-relaxed text-muted">{respuesta}</p>
        </details>
      ))}
    </div>
  );
}
