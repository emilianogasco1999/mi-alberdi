import type { Metadata } from 'next';
import { ERROR_SUPPORT_EMAIL } from '@/components/errors/error-catalog';
import { ErrorPageTemplate } from '@/components/errors/ErrorPageTemplate';
import { ROUTES } from '@/core/config/routes';
import { canAccessRoute } from '@/features/auth/domain/services/route-access';
import { getCurrentSessionSummary } from '@/features/auth/infrastructure/services/server-session.service';

export const metadata: Metadata = {
  title: 'Acceso denegado | Mi Alberdi',
  robots: { index: false, follow: false },
};

export default async function AccesoDenegadoPage() {
  const session = await getCurrentSessionSummary();

  const context = session
    ? {
        title: `Cuenta conectada: ${session.email}`,
        subtitle: `Si creés que esto es un error, probá cambiar de cuenta o escribinos a ${ERROR_SUPPORT_EMAIL}`,
      }
    : undefined;

  const canGoToDashboard = session !== null && canAccessRoute(ROUTES.dashboard, session.rol);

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
