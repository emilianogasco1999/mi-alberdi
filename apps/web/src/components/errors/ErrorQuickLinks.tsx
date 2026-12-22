'use client';

import Link from 'next/link';
import { ROUTES } from '@/core/config/routes';
import { useAuthStore } from '@/core/store/auth.store';
import type { ErrorQuickLink } from './error-catalog';

interface ErrorQuickLinksProps {
  links?: ErrorQuickLink[];
}

export function ErrorQuickLinks({ links }: ErrorQuickLinksProps) {
  const user = useAuthStore((state) => state.user);

  const items: ErrorQuickLink[] = links ?? [
    { label: 'Farmacias de turno', href: '/#farmacias' },
    {
      label: 'Sumar mi negocio',
      href: user ? ROUTES.negocioNuevo : ROUTES.registroConReturnUrl(ROUTES.negocioNuevo),
    },
  ];

  return (
    <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
      {items.map((link) => (
        <Link
          key={link.label}
          href={link.href}
          className="text-[13px] font-semibold text-primary transition-colors hover:text-primary-dark hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 rounded-sm"
        >
          {link.label}
        </Link>
      ))}
    </div>
  );
}
