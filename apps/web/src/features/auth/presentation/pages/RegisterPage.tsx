import { AuthShell } from '../components/AuthShell';
import { RegisterForm } from '../components/RegisterForm';
import { SocialAuthButtons } from '../components/SocialAuthButtons';

interface RegisterPageProps {
  returnUrl?: string | null;
  oauthError?: string | null;
}

export function RegisterPage({ returnUrl, oauthError }: RegisterPageProps) {
  return (
    <AuthShell
      activeTab="registro"
      title="Creá tu cuenta"
      subtitle="Sumate a Mi Alberdi y descubrí los negocios de tu barrio."
    >
      <SocialAuthButtons returnUrl={returnUrl} errorRedirectPath="/registro" />
      <RegisterForm returnUrl={returnUrl} oauthError={oauthError} />
    </AuthShell>
  );
}
