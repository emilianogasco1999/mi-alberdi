import Link from 'next/link';

export function SobreMiAlberdiSection() {
  return (
    <section
      aria-labelledby="sobre-mi-alberdi-titulo"
      className="bg-surface-faint px-4 py-10 sm:px-6 sm:py-14"
    >
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col items-start gap-6 rounded-panel border border-hairline bg-white px-6 py-8 sm:px-10 sm:py-9 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
          <div className="max-w-3xl space-y-2">
            <p className="text-xs font-bold uppercase tracking-wide text-primary">
              Nuestra historia
            </p>
            <h2
              id="sobre-mi-alberdi-titulo"
              className="font-display text-2xl font-bold leading-[1.2] text-ink sm:text-[26px]"
            >
              Hecho para los vecinos y comercios de Alberdi
            </h2>
            <p className="text-sm leading-relaxed text-muted sm:text-[15px]">
              Nacimos para conectar comercios, profesionales y servicios locales de Juan Bautista
              Alberdi en un solo lugar, sin comisiones ni intermediarios.
            </p>
          </div>

          <div className="flex w-full shrink-0 flex-col gap-3 sm:w-auto sm:flex-row sm:items-center">
            <Link
              href="/quienes-somos"
              className="inline-flex min-h-[41px] items-center justify-center whitespace-nowrap rounded-full border border-outline bg-white px-5 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-surface-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
            >
              Conocé nuestra historia
            </Link>
            <Link
              href="/planes"
              className="inline-flex min-h-[41px] items-center justify-center whitespace-nowrap rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
            >
              Ver planes y precios
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
