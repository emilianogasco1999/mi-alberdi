'use client';

import Link from 'next/link';
import { AlertCircle, CheckCircle2, Loader2, MailWarning, RefreshCw } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ROUTES } from '@/core/config/routes';
import { InputField } from '@/components/Form/InputField';
import { PasswordField } from '@/components/Form/PasswordField';
import { Button } from '@/components/ui/button';
import { FieldGroup } from '@/components/ui/field';
import {
  EmailNotVerifiedError,
  InvalidCredentialsError,
  VerificationRateLimitError,
} from '../../domain/errors/auth.errors';
import { buildVerificationCallbackUrl } from '../../domain/services/email-verification-state';
import { resolveOAuthErrorMessage } from '../../domain/services/oauth-error-message';
import { useGoogleOAuthCallback } from '../hooks/useGoogleOAuthCallback';
import { useLoginMutation } from '../mutations/useLoginMutation';
import { useResendVerificationMutation } from '../mutations/useResendVerificationMutation';
import { loginSchema, type LoginFormValues } from '../validation/login.validation';

const GENERIC_ERROR_MESSAGE = 'No pudimos iniciar sesión. Intentá de nuevo en unos minutos.';

interface LoginFormProps {
  returnUrl?: string | null;
  passwordResetSuccess?: boolean;
  oauthProvider?: string | null;
  oauthError?: string | null;
}

export function LoginForm({
  returnUrl,
  passwordResetSuccess,
  oauthProvider,
  oauthError,
}: LoginFormProps) {
  const { mutate: login, isPending: isLoginPending, isError, error: loginError } = useLoginMutation({
    returnUrl,
  });
  const { isCompletingOAuth, oauthCallbackError } = useGoogleOAuthCallback({
    oauthProvider,
    returnUrl,
  });
  const isPending = isLoginPending || isCompletingOAuth;
  const oauthErrorMessage = oauthCallbackError ?? resolveOAuthErrorMessage(oauthError);
  const {
    mutate: resendVerification,
    isPending: isResending,
    isSuccess: isResendSuccess,
    isError: isResendError,
    error: resendError,
  } = useResendVerificationMutation();

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = (values: LoginFormValues) => {
    login(values);
  };

  const isEmailNotVerified = loginError instanceof EmailNotVerifiedError;
  const errorMessage =
    loginError instanceof InvalidCredentialsError ? loginError.message : GENERIC_ERROR_MESSAGE;

  const handleResendFromLogin = () => {
    const email = getValues('email').trim();
    if (!email) return;
    const callbackURL =
      typeof window !== 'undefined'
        ? buildVerificationCallbackUrl(window.location.origin, returnUrl)
        : undefined;
    resendVerification({ email, callbackURL });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="w-full space-y-4">
      {isCompletingOAuth && (
        <div
          role="status"
          className="flex items-center gap-2.5 rounded-input border border-primary/25 bg-primary/5 px-4 py-3 text-sm text-primary-dark"
        >
          <Loader2 className="h-4 w-4 shrink-0 animate-spin text-primary" aria-hidden="true" />
          <p>Completando tu ingreso con Google...</p>
        </div>
      )}

      {passwordResetSuccess && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-input border border-primary/25 bg-primary/5 px-4 py-3 text-sm text-primary-dark"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
          <p>Tu contraseña se actualizó correctamente. Ya podés ingresar con tu nueva clave.</p>
        </div>
      )}

      {isError && isEmailNotVerified && (
        <div
          role="alert"
          className="space-y-3 rounded-input border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950"
        >
          <div className="flex items-start gap-2.5">
            <MailWarning className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
            <div className="space-y-1">
              <p className="font-semibold">Tu cuenta todavía no está verificada</p>
              <p className="text-xs text-amber-900">{loginError.message}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isResending}
              onClick={handleResendFromLogin}
              className="border-amber-300 bg-white text-amber-950 hover:bg-amber-100"
            >
              {isResending ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  Reenviando...
                </>
              ) : (
                <>
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  Reenviar email de verificación
                </>
              )}
            </Button>

            {isResendSuccess && (
              <span className="text-xs font-medium text-primary-dark">
                ¡Correo reenviado! Revisá tu casilla.
              </span>
            )}
            {isResendError && (
              <span className="text-xs font-medium text-red-700">
                {resendError instanceof VerificationRateLimitError
                  ? resendError.message
                  : 'No pudimos reenviar el correo.'}
              </span>
            )}
          </div>
        </div>
      )}

      {((isError && !isEmailNotVerified) || oauthErrorMessage) && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-input border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p>{isError && !isEmailNotVerified ? errorMessage : oauthErrorMessage}</p>
        </div>
      )}

      <FieldGroup>
        <InputField
          label="Correo electrónico"
          type="email"
          autoComplete="email"
          placeholder="tu@correo.com"
          disabled={isPending}
          error={errors.email?.message}
          {...register('email')}
        />

        <PasswordField
          label="Contraseña"
          autoComplete="current-password"
          placeholder="••••••••"
          disabled={isPending}
          error={errors.password?.message}
          {...register('password')}
        />

        <div className="flex justify-end">
          <Link
            href={ROUTES.olvideContrasena}
            className="text-xs font-medium text-primary hover:underline"
          >
            ¿Olvidaste tu contraseña?
          </Link>
        </div>

        <Button type="submit" disabled={isPending} className="w-full">
          {isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-label="Ingresando" />
          ) : (
            'Iniciar sesión'
          )}
        </Button>
      </FieldGroup>
    </form>
  );
}
