import type { HorarioNegocioDTO } from '@mi-alberdi/shared';
import { agruparHorarios } from '../../domain/services/horarios';

interface HorariosCardProps {
  horarios: HorarioNegocioDTO[];
  ubicacionId: string | null;
}

export function HorariosCard({ horarios, ubicacionId }: HorariosCardProps) {
  const filas = agruparHorarios(horarios, ubicacionId);
  if (filas.length === 0) return null;

  return (
    <section
      aria-labelledby="horarios-titulo"
      className="rounded-card border border-hairline bg-white p-5 sm:p-6"
    >
      <h2 id="horarios-titulo" className="font-display text-2xl font-semibold text-ink">
        Horarios de atención
      </h2>
      <dl className="mt-4 space-y-3 text-sm">
        {filas.map(({ dias, texto }) => (
          <div
            key={dias}
            className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5"
          >
            <dt className="whitespace-nowrap text-muted">{dias}</dt>
            <dd
              className={
                texto === 'Cerrado'
                  ? 'whitespace-nowrap text-muted'
                  : 'whitespace-nowrap font-medium text-ink'
              }
            >
              {texto}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
