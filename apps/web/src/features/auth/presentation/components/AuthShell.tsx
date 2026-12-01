import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { AuthTabs, type AuthTab } from './AuthTabs';

interface AuthShellProps {
  activeTab: AuthTab;
  title: string;
  subtitle: string;
  children: React.ReactNode;
}

/**
 * Layout de pantalla completa de Login / Registro (Penpot "02 - Login y Registro"):
 * panel institucional verde a la izquierda (arriba en mobile) y formulario a la derecha.
 */
export function AuthShell({ activeTab, title, subtitle, children }: AuthShellProps) {
  return (
    <div className="flex min-h-screen flex-col bg-white lg:flex-row">
      <aside className="flex flex-col justify-between gap-8 bg-primary px-6 py-8 text-white sm:px-10 lg:w-1/2 lg:px-16 lg:py-12">
        <Link
          href="/"
          className="inline-flex w-fit items-center gap-2 text-xs font-medium text-white/90 hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Volver al inicio
        </Link>

        <div className="space-y-4">
          <span
            aria-hidden="true"
            className="flex h-12 w-12 items-center justify-center rounded-xl bg-cream font-display text-2xl font-bold text-primary"
          >
            A
          </span>
          <h2 className="font-display text-3xl font-bold leading-tight sm:text-4xl lg:text-5xl">
            Una sola cuenta para todo en Mi Alberdi
          </h2>
          <p className="max-w-md text-sm text-cream lg:text-base">
            Guardá tus comercios favoritos, dejá reseñas reales a otros vecinos y administrá todos
            tus negocios o emprendimientos desde el mismo perfil.
          </p>
        </div>

        <p className="hidden text-xs font-semibold text-white lg:block">
          Juan Bautista Alberdi · Plataforma Comercial y Comunitaria
        </p>
      </aside>

      <main className="flex flex-1 items-center justify-center px-4 py-10 sm:px-8">
        <div className="w-full max-w-md space-y-6">
          <AuthTabs active={activeTab} />

          <div className="space-y-1">
            <h1 className="font-display text-2xl font-semibold text-ink">{title}</h1>
            <p className="text-sm text-muted">{subtitle}</p>
          </div>

          {children}
        </div>
      </main>
    </div>
  );
}
