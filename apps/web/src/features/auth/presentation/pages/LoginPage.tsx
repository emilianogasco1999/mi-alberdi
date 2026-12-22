import { AuthShell } from '../components/AuthShell';
import { LoginForm } from '../components/LoginForm';
import { SocialAuthButtons } from '../components/SocialAuthButtons';

interface LoginPageProps {
  returnUrl?: string | null;
  passwordResetSuccess?: boolean;
  oauthProvider?: string | null;
  oauthError?: string | null;
}

export function LoginPage({
  returnUrl,
  passwordResetSuccess,
  oauthProvider,
  oauthError,
}: LoginPageProps) {
  return (
    <AuthShell
      activeTab="login"
      title="Ingresá a tu cuenta"
      subtitle="Gestioná tu comercio, oficio o perfil de vecino"
    >
      <SocialAuthButtons
        returnUrl={returnUrl}
        errorRedirectPath="/login"
        disabled={oauthProvider === 'google'}
      />
      <LoginForm
        returnUrl={returnUrl}
        passwordResetSuccess={passwordResetSuccess}
        oauthProvider={oauthProvider}
        oauthError={oauthError}
      />
    </AuthShell>
  );
}
