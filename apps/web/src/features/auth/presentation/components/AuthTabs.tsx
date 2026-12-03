import Link from 'next/link';
import { cn } from '@/lib/utils';

export type AuthTab = 'login' | 'registro';

const TABS: ReadonlyArray<{ id: AuthTab; label: string; href: string }> = [
  { id: 'login', label: 'Iniciar sesión', href: '/login' },
  { id: 'registro', label: 'Crear cuenta', href: '/registro' },
];

/** Selector Iniciar sesión | Crear cuenta. Son enlaces reales: cada tab es una ruta. */
export function AuthTabs({ active }: { active: AuthTab }) {
  return (
    <nav
      aria-label="Acceso a Mi Alberdi"
      className="grid grid-cols-2 gap-1 rounded-input bg-surface-soft p-1"
    >
      {TABS.map((tab) => {
        const isActive = tab.id === active;
        return (
          <Link
            key={tab.id}
            href={tab.href}
            aria-current={isActive ? 'page' : undefined}
            className={cn(
              'rounded-[9px] px-3 py-2 text-center text-sm font-medium transition-colors',
              isActive ? 'bg-white text-ink shadow-xs' : 'text-muted hover:text-ink',
            )}
          >
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
