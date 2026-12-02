import { AuthShell } from '../components/AuthShell';
import { LoginForm } from '../components/LoginForm';

interface LoginPageProps {
  returnUrl?: string | null;
}

export function LoginPage({ returnUrl }: LoginPageProps) {
  return (
    <AuthShell
      activeTab="login"
      title="Te damos la bienvenida"
      subtitle="Elegí cómo preferís ingresar a tu cuenta."
    >
      <LoginForm returnUrl={returnUrl} />
    </AuthShell>
  );
}
