import Link from 'next/link';

export function CtaFinalBanner() {
  return (
    <section
      aria-labelledby="cta-final-titulo"
      className="mx-auto max-w-6xl px-4 pb-12 pt-4 sm:px-6 sm:pb-16 sm:pt-6"
    >
      <div className="mx-auto flex max-w-[960px] flex-col items-start gap-6 rounded-panel bg-primary px-6 py-8 text-white sm:px-10 sm:py-10 md:flex-row md:items-center md:justify-between lg:px-12 lg:py-11">
        <div className="max-w-xl space-y-2">
          <p className="text-xs font-semibold text-cream/85">Para comercios y emprendedores</p>
          <h2
            id="cta-final-titulo"
            className="font-display text-2xl font-bold leading-[1.2] text-white sm:text-[30px]"
          >
            ¿Tenés un negocio o servicio en Alberdi?
          </h2>
          <p className="text-sm leading-relaxed text-cream/90 sm:text-[15px]">
            Sumate a la vidriera digital de la ciudad. Sin comisiones por ventas, contacto directo
            por WhatsApp y herramientas para atraer nuevos clientes.
          </p>
        </div>

        <Link
          href="/registro?returnUrl=/dashboard/negocios/nuevo"
          className="inline-flex min-h-[44px] w-full shrink-0 items-center justify-center rounded-full bg-cream px-7 py-3 text-sm font-semibold text-primary transition-colors hover:bg-cream-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cream focus-visible:ring-offset-2 focus-visible:ring-offset-primary md:w-auto"
        >
          Quiero sumarme
        </Link>
      </div>
    </section>
  );
}
