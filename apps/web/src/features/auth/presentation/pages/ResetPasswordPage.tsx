import { AuthShell } from '../components/AuthShell';
import { ResetPasswordForm } from '../components/ResetPasswordForm';

interface ResetPasswordPageProps {
  token?: string | null;
  error?: string | null;
}

export function ResetPasswordPage({ token, error }: ResetPasswordPageProps) {
  return (
    <AuthShell
      title="Elegí una nueva contraseña"
      subtitle="Ingresá tu nueva contraseña para volver a acceder a tu cuenta"
    >
      <ResetPasswordForm token={token} urlError={error} />
    </AuthShell>
  );
}
