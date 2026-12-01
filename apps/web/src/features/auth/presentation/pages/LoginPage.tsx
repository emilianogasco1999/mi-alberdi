import { AuthShell } from '../components/AuthShell';
import { LoginForm } from '../components/LoginForm';

interface LoginPageProps {
  returnUrl?: string | null;
}

export function LoginPage({ returnUrl }: LoginPageProps) {
  return (
    <AuthShell
      activeTab="login"
      title="Ingresá a tu cuenta"
      subtitle="Gestioná tu comercio, oficio o perfil de vecino"
    >
      <LoginForm returnUrl={returnUrl} />
    </AuthShell>
  );
}
