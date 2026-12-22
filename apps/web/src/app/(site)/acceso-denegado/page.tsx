import { headers } from 'next/headers';
import type { Metadata } from 'next';
import type { RolUsuario } from '@mi-alberdi/shared';
import { ERROR_SUPPORT_EMAIL } from '@/components/errors/error-catalog';
import { ErrorPageTemplate } from '@/components/errors/ErrorPageTemplate';
import { API_ORIGIN } from '@/core/config/api-origin';
import { ROUTES } from '@/core/config/routes';

export const metadata: Metadata = {
  title: 'Acceso denegado | Mi Alberdi',
  robots: { index: false, follow: false },
};

const SESSION_TIMEOUT_MS = 3000;

interface SessionPayload {
  user?: {
    email?: string | null;
    role?: string | null;
  } | null;
}

async function getCurrentSessionSummary(): Promise<{ email: string; rol: RolUsuario } | null> {
  try {
    const headerList = await headers();
    const cookie = headerList.get('cookie') ?? '';
    if (!cookie.includes('session_token')) return null;

    const response = await fetch(`${API_ORIGIN}/api/auth/get-session`, {
      headers: { cookie },
      cache: 'no-store',
      signal: AbortSignal.timeout(SESSION_TIMEOUT_MS),
    });
    if (!response.ok) return null;

    const data = (await response.json()) as SessionPayload | null;
    if (!data?.user?.email) return null;

    const rawRole = data.user.role;
    const rol: RolUsuario =
      rawRole === 'admin' || rawRole === 'comerciante' || rawRole === 'moderador'
        ? rawRole
        : 'vecino';

    return { email: data.user.email, rol };
  } catch {
    return null;
  }
}

export default async function AccesoDenegadoPage() {
  const session = await getCurrentSessionSummary();

  const context = session
    ? {
        title: `Cuenta conectada: ${session.email}`,
        subtitle: `Si creés que esto es un error, probá cambiar de cuenta o escribinos a ${ERROR_SUPPORT_EMAIL}`,
      }
    : undefined;

  const canGoToDashboard =
    session &&
    (session.rol === 'admin' || session.rol === 'comerciante' || session.rol === 'moderador');

  return (
    <ErrorPageTemplate
      code={403}
      context={context}
      secondaryAction={
        canGoToDashboard
          ? { label: 'Ir a mi panel', href: ROUTES.dashboard }
          : { label: 'Explorar negocios', href: ROUTES.negocios }
      }
    />
  );
}
