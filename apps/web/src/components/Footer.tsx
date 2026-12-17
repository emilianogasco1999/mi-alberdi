import Image from 'next/image';
import Link from 'next/link';
import logo from '@/app/assets/Logotipo-MiAlberdi.svg';

const EXPLORAR_LINKS = [
  { href: '/#rubros', label: 'Todos los rubros' },
  { href: '/#farmacias', label: 'Farmacias de turno' },
  { href: '/#emergencias', label: 'Teléfonos útiles' },
] as const;

const NEGOCIOS_LINKS = [
  { href: '/planes', label: 'Planes y precios' },
  { href: '/login', label: 'Ingresar a mi cuenta' },
  { href: '/quienes-somos', label: 'Contacto comercial' },
] as const;

const COMUNIDAD_LINKS = [
  { href: 'https://instagram.com', label: 'Instagram' },
  { href: 'https://facebook.com', label: 'Facebook' },
  { href: 'https://wa.me/', label: 'WhatsApp' },
] as const;

export function Footer() {
  return (
    <footer className="bg-primary-dark text-cream">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Link href="/" className="inline-flex items-center gap-3">
              <Image
                src={logo}
                alt="Mi Alberdi"
                width={56}
                height={57}
                className="h-auto w-[56px] rounded-chip"
              />
              <span className="font-display text-3xl font-bold text-white">Mi Alberdi</span>
            </Link>
            <p className="mt-4 max-w-xs text-xs leading-relaxed text-cream/85">
              La guía comercial y comunitaria de Juan Bautista Alberdi. Conectamos vecinos con
              comercios, servicios y profesionales locales.
            </p>
          </div>

          <div>
            <h3 className="font-display text-base font-semibold text-white">Explorar</h3>
            <ul className="mt-3 space-y-2.5 text-xs text-cream/85">
              {EXPLORAR_LINKS.map(({ href, label }) => (
                <li key={label}>
                  <Link href={href} className="transition-colors hover:text-white hover:underline">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-display text-base font-semibold text-white">Para negocios</h3>
            <ul className="mt-3 space-y-2.5 text-xs text-cream/85">
              {NEGOCIOS_LINKS.map(({ href, label }) => (
                <li key={label}>
                  <Link href={href} className="transition-colors hover:text-white hover:underline">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-display text-base font-semibold text-white">Comunidad</h3>
            <ul className="mt-3 space-y-2.5 text-xs text-cream/85">
              {COMUNIDAD_LINKS.map(({ href, label }) => (
                <li key={label}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition-colors hover:text-white hover:underline"
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-1.5 border-t border-white/15 pt-6 text-xs text-cream/75 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 Mi Alberdi. Todos los derechos reservados.</p>
          <p className="sm:hidden">Hecho para Juan Bautista Alberdi, Tucumán.</p>
        </div>
      </div>
    </footer>
  );
}
