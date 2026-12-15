'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertCircle, ArrowLeft, CheckCircle2, Loader2, Mail, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { InputField } from '@/components/Form/InputField';
import { useAuthStore } from '@/core/store/auth.store';
import { VerificationRateLimitError } from '../../domain/errors/auth.errors';
import {
  buildVerificationCallbackUrl,
  getVerificationErrorMessage,
  type VerificationScreenState,
} from '../../domain/services/email-verification-state';
import { resolvePostLoginRoute } from '../../domain/services/post-login-route';
import { AuthRepositoryImpl } from '../../infrastructure/repositories/auth.repository.impl';
import { useResendVerificationMutation } from '../mutations/useResendVerificationMutation';

const RESEND_COOLDOWN_SECONDS = 60;

interface VerifyEmailCardProps {
  initialState: VerificationScreenState;
  initialEmail?: string | null;
  errorCode?: string | null;
  returnUrl?: string | null;
}

export function VerifyEmailCard({
  initialState,
  initialEmail,
  errorCode,
  returnUrl,
}: VerifyEmailCardProps) {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const setSession = useAuthStore((state) => state.setSession);

  const [screenState, setScreenState] = useState<VerificationScreenState>(initialState);
  const [emailInput, setEmailInput] = useState(initialEmail ?? '');
  const [emailError, setEmailError] = useState<string | undefined>(undefined);
  const [cooldown, setCooldown] = useState(0);
  const [isSyncingSession, setIsSyncingSession] = useState(initialState === 'verificado');

  const {
    mutate: resendEmail,
    isPending: isResending,
    isError: isResendError,
    error: resendError,
  } = useResendVerificationMutation();

  useEffect(() => {
    setScreenState(initialState);
    if (initialEmail) {
      setEmailInput(initialEmail);
    }
  }, [initialState, initialEmail]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setInterval(() => {
      setCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  useEffect(() => {
    if (screenState !== 'verificado') {
      setIsSyncingSession(false);
      return;
    }

    let cancelled = false;
    const syncSession = async () => {
      try {
        const currentUser = await new AuthRepositoryImpl().getMe();
        if (!cancelled) {
          setSession(currentUser.toDTO());
        }
      } catch {
        // Si autoSignIn no dejó sesión o expiró, el usuario puede iniciar sesión manualmente.
      } finally {
        if (!cancelled) {
          setIsSyncingSession(false);
        }
      }
    };

    void syncSession();
    return () => {
      cancelled = true;
    };
  }, [screenState, setSession]);

  const handleResend = (targetEmail: string) => {
    const trimmed = targetEmail.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setEmailError('Ingresá un correo electrónico válido');
      return;
    }
    setEmailError(undefined);

    const callbackURL =
      typeof window !== 'undefined'
        ? buildVerificationCallbackUrl(window.location.origin, returnUrl)
        : undefined;

    resendEmail(
      { email: trimmed, callbackURL },
      {
        onSuccess: () => {
          setCooldown(RESEND_COOLDOWN_SECONDS);
          if (screenState === 'error') {
            setScreenState('enviado');
          }
        },
      },
    );
  };

  const resendErrorMessage =
    resendError instanceof VerificationRateLimitError
      ? resendError.message
      : 'No pudimos reenviar el correo. Intentá de nuevo en unos minutos.';

  const loginHref = returnUrl ? `/login?returnUrl=${encodeURIComponent(returnUrl)}` : '/login';

  return (
    <div className="w-full max-w-md rounded-panel border border-hairline bg-white p-6 shadow-sm sm:p-8">
      {screenState === 'enviado' && (
        <div className="space-y-5">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Mail className="h-6 w-6" aria-hidden="true" />
          </div>

          <div className="space-y-1.5">
            <h1 className="font-display text-2xl font-bold text-ink sm:text-[28px]">
              Te enviamos un email
            </h1>
            <p className="text-sm text-muted">
              {emailInput ? (
                <>
                  Enviamos un enlace de verificación a{' '}
                  <strong className="font-semibold text-ink">{emailInput}</strong>. Hacé clic en el
                  enlace para activar tu cuenta.
                </>
              ) : (
                'Revisá tu casilla de correo y hacé clic en el enlace de verificación para activar tu cuenta.'
              )}
            </p>
          </div>

          <div className="rounded-input border border-cream bg-cream-light p-4 text-xs leading-relaxed text-ink-soft">
            <p className="font-semibold text-ink">¿No encontrás el correo?</p>
            <p className="mt-1">
              Revisá tu carpeta de spam o promociones. El enlace tiene una validez de 60 minutos.
            </p>
          </div>

          {!initialEmail && (
            <InputField
              label="Correo electrónico"
              type="email"
              placeholder="tu@correo.com"
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
              error={emailError}
              disabled={isResending}
            />
          )}

          {isResendError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-input border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <p>{resendErrorMessage}</p>
            </div>
          )}

          <Button
            type="button"
            variant="outline"
            className="w-full"
            disabled={isResending || cooldown > 0}
            onClick={() => handleResend(emailInput)}
          >
            {isResending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Reenviando...
              </>
            ) : cooldown > 0 ? (
              `Reenviar email en ${cooldown}s`
            ) : (
              <>
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                Reenviar email
              </>
            )}
          </Button>

          <Link
            href={loginHref}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Volver a Iniciar sesión
          </Link>
        </div>
      )}

      {screenState === 'verificado' && (
        <div className="space-y-5">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-success">
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
          </div>

          <div className="space-y-1.5">
            <h1 className="font-display text-2xl font-bold text-ink sm:text-[28px]">
              ¡Tu correo fue verificado!
            </h1>
            <p className="text-sm text-muted">
              Tu cuenta en Mi Alberdi ya está activa y lista para usar.
            </p>
          </div>

          <div className="rounded-input border border-emerald-200 bg-emerald-50 p-4 text-sm text-primary-dark">
            Confirmamos tu dirección de correo electrónico correctamente. Ya podés guardar tus
            comercios favoritos, opinar y gestionar tu perfil.
          </div>

          {isSyncingSession ? (
            <Button type="button" disabled className="w-full">
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              Preparando tu cuenta...
            </Button>
          ) : user ? (
            <Button
              type="button"
              className="w-full"
              onClick={() => router.replace(resolvePostLoginRoute(user.rol, returnUrl))}
            >
              Ir a Mi Alberdi
            </Button>
          ) : (
            <Button asChild className="w-full">
              <Link href={loginHref}>Iniciar sesión</Link>
            </Button>
          )}
        </div>
      )}

      {screenState === 'error' && (
        <div className="space-y-5">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-700">
            <AlertCircle className="h-6 w-6" aria-hidden="true" />
          </div>

          <div className="space-y-1.5">
            <h1 className="font-display text-2xl font-bold text-ink sm:text-[28px]">
              Enlace expirado o inválido
            </h1>
            <p className="text-sm text-muted">
              Este enlace de verificación ya venció o fue utilizado.
            </p>
          </div>

          <div
            role="alert"
            className="rounded-input border border-red-200 bg-red-50 p-4 text-sm text-red-900"
          >
            {getVerificationErrorMessage(errorCode)}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleResend(emailInput);
            }}
            className="space-y-4"
            noValidate
          >
            <InputField
              label="Correo electrónico"
              type="email"
              autoComplete="email"
              placeholder="tu@correo.com"
              value={emailInput}
              onChange={(e) => {
                setEmailInput(e.target.value);
                if (emailError) setEmailError(undefined);
              }}
              error={emailError}
              disabled={isResending}
            />

            {isResendError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-input border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <p>{resendErrorMessage}</p>
              </div>
            )}

            <Button type="submit" className="w-full" disabled={isResending || cooldown > 0}>
              {isResending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Enviando enlace...
                </>
              ) : cooldown > 0 ? (
                `Reenviar en ${cooldown}s`
              ) : (
                'Solicitar un nuevo enlace'
              )}
            </Button>
          </form>

          <Link
            href={loginHref}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Volver a Iniciar sesión
          </Link>
        </div>
      )}
    </div>
  );
}
