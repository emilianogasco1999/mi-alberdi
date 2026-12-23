import { ROI_BANNER } from '../../domain/constants/planes.content';

export function RoiBanner() {
  return (
    <section
      aria-labelledby="roi-banner-title"
      className="rounded-panel border border-hairline bg-surface-faint px-6 py-8 text-center sm:px-8"
    >
      <h2
        id="roi-banner-title"
        className="font-display text-xl font-semibold text-ink sm:text-2xl"
      >
        {ROI_BANNER.titulo}
      </h2>
      <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
        Si cada cliente nuevo te deja una ganancia promedio de {ROI_BANNER.clienteGanancia}, con
        solo <strong className="font-semibold text-primary">{ROI_BANNER.clientesNecesarios}</strong>{' '}
        nuevos en todo el mes ya cubriste el {ROI_BANNER.planReferencia} y el resto es ganancia pura
        para tu negocio.
      </p>
    </section>
  );
}
