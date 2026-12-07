import { Star } from 'lucide-react';
import { TESTIMONIOS_VECINOS } from '../../domain/constants/home-sections';

export function TestimoniosSection() {
  return (
    <section
      aria-labelledby="testimonios-titulo"
      className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12"
    >
      <div className="mb-6 flex flex-col gap-1">
        <h2
          id="testimonios-titulo"
          className="font-display text-2xl font-bold leading-[1.2] text-ink sm:text-[30px]"
        >
          Qué dicen los vecinos
        </h2>
        <p className="text-sm text-muted">Opiniones reales ordenadas por las más recientes</p>
      </div>

      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
        {TESTIMONIOS_VECINOS.map((item) => (
          <li
            key={item.id}
            className="flex flex-col gap-3 rounded-card border border-hairline bg-white p-5"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-0.5" aria-label="5 de 5 estrellas">
                {Array.from({ length: 5 }, (_, index) => (
                  <Star
                    key={index}
                    className="h-4 w-4 fill-amber-400 text-amber-400"
                    aria-hidden="true"
                  />
                ))}
              </div>
              <span className="text-[11px] font-semibold text-muted">{item.fecha}</span>
            </div>

            <p className="text-sm font-medium leading-relaxed text-ink-soft">{item.texto}</p>

            <div className="mt-auto border-t border-surface-soft pt-3">
              <p className="text-xs font-semibold text-ink">{item.autor}</p>
              <p className="text-xs text-primary">{item.referencia}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
