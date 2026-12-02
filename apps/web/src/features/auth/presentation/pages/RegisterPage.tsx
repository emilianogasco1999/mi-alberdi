import { AuthShell } from '../components/AuthShell';
import { RegisterForm } from '../components/RegisterForm';

interface RegisterPageProps {
  returnUrl?: string | null;
}

export function RegisterPage({ returnUrl }: RegisterPageProps) {
  return (
    <AuthShell
      activeTab="registro"
      title="Creá tu cuenta"
      subtitle="Sumate a Mi Alberdi y descubrí los negocios de tu barrio."
    >
      <RegisterForm returnUrl={returnUrl} />
    </AuthShell>
  );
}
