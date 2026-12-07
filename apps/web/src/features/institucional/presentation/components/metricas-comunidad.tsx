import {
  METRICAS_ACTUALIZACION,
  METRICAS_EDITORIALES,
  type MetricaEditorial,
} from '../../domain/constants/institucional.content';

interface MetricasComunidadProps {
  metricas?: readonly MetricaEditorial[];
  fechaActualizacion?: string;
}

export function MetricasComunidad({
  metricas = METRICAS_EDITORIALES,
  fechaActualizacion = METRICAS_ACTUALIZACION,
}: MetricasComunidadProps) {
  return (
    <section aria-label="Métricas de la comunidad" className="space-y-4">
      <dl className="grid grid-cols-1 gap-8 sm:grid-cols-3">
        {metricas.map(({ id, valor, etiqueta }) => (
          <div key={id} className="flex flex-col gap-1">
            <dt className="order-2 text-sm leading-[1.2] text-muted">{etiqueta}</dt>
            <dd className="order-1 font-display text-[40px] font-bold leading-[1.2] text-ink">
              {valor}
            </dd>
          </div>
        ))}
      </dl>
      <p className="text-xs leading-[1.2] text-muted/70">{fechaActualizacion}</p>
    </section>
  );
}
