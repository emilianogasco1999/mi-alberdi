import { resolveVerificationScreenState } from '../../domain/services/email-verification-state';
import { VerifyEmailCard } from '../components/VerifyEmailCard';

interface VerifyEmailPageProps {
  estado?: string | null;
  email?: string | null;
  error?: string | null;
  returnUrl?: string | null;
}

export function VerifyEmailPage({ estado, email, error, returnUrl }: VerifyEmailPageProps) {
  const initialState = resolveVerificationScreenState({ estado, error });

  return (
    <section className="flex min-h-[calc(100vh-14rem)] items-center justify-center bg-surface-faint px-4 py-12">
      <VerifyEmailCard
        initialState={initialState}
        initialEmail={email}
        errorCode={error}
        returnUrl={returnUrl}
      />
    </section>
  );
}
