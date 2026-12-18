'use client';

import { useState } from 'react';
import { AlertCircle, Loader2 } from 'lucide-react';
import { authClient } from '@/lib/auth-client';
import { Button } from '@/components/ui/button';
import { isSafeInternalPath } from '../../domain/services/post-login-route';

interface SocialAuthButtonsProps {
  returnUrl?: string | null;
  errorRedirectPath?: '/login' | '/registro';
  disabled?: boolean;
}

/**
 * Botones de acceso social y separador para Login y Registro.
 * El botón de Apple permanece comentado temporalmente hasta habilitar su flujo.
 */
export function SocialAuthButtons({
  returnUrl,
  errorRedirectPath = '/login',
  disabled = false,
}: SocialAuthButtonsProps) {
  const [isPending, setIsPending] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const handleGoogleSignIn = async () => {
    setLocalError(null);
    setIsPending(true);

    try {
      const origin = typeof window !== 'undefined' ? window.location.origin : '';
      const callbackParams = new URLSearchParams({ oauth: 'google' });
      if (returnUrl && isSafeInternalPath(returnUrl)) {
        callbackParams.set('returnUrl', returnUrl);
      }

      const errorParams = new URLSearchParams();
      if (returnUrl && isSafeInternalPath(returnUrl)) {
        errorParams.set('returnUrl', returnUrl);
      }
      const errorQs = errorParams.toString();

      const { error } = await authClient.signIn.social({
        provider: 'google',
        callbackURL: `${origin}/login?${callbackParams.toString()}`,
        errorCallbackURL: `${origin}${errorRedirectPath}${errorQs ? `?${errorQs}` : ''}`,
      });

      if (error) {
        setLocalError('No pudimos iniciar el ingreso con Google. Intentá de nuevo en unos minutos.');
        setIsPending(false);
      }
    } catch {
      setLocalError('No pudimos conectar con Google. Intentá de nuevo en unos minutos.');
      setIsPending(false);
    }
  };

  const isDisabled = disabled || isPending;

  return (
    <div className="space-y-5">
      {localError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-input border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p>{localError}</p>
        </div>
      )}

      {/* Cuando se habilite Apple, cambiar a grid grid-cols-2 gap-3 */}
      <div className="grid grid-cols-1 gap-3">
        <Button
          type="button"
          variant="outline"
          disabled={isDisabled}
          onClick={handleGoogleSignIn}
          className="w-full gap-2.5 border-hairline text-ink"
        >
          {isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="currentColor"
                d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27 3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10 5.35 0 9.25-3.67 9.25-9.09 0-1.15-.15-1.81-.15-1.81Z"
              />
            </svg>
          )}
          {isPending ? 'Conectando con Google...' : 'Continuar con Google'}
        </Button>

        {/*
        <Button type="button" variant="outline" className="w-full gap-2.5 border-hairline text-ink">
          <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="currentColor"
              d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43Zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45Z"
            />
          </svg>
          Apple
        </Button>
        */}
      </div>

      <div className="relative flex items-center">
        <div className="flex-grow border-t border-hairline" />
        <span className="mx-4 shrink-0 text-xs font-medium text-muted">o con tu correo</span>
        <div className="flex-grow border-t border-hairline" />
      </div>
    </div>
  );
}
