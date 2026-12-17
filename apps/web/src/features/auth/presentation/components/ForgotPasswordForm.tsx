'use client';

import Link from 'next/link';
import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ROUTES } from '@/core/config/routes';
import { InputField } from '@/components/Form/InputField';
import { Button } from '@/components/ui/button';
import { FieldGroup } from '@/components/ui/field';
import { PasswordResetRateLimitError } from '../../domain/errors/auth.errors';
import { useRequestPasswordResetMutation } from '../mutations/useRequestPasswordResetMutation';
import {
  forgotPasswordSchema,
  type ForgotPasswordFormValues,
} from '../validation/password-recovery.validation';
import { SupportContactBox } from './SupportContactBox';

export function ForgotPasswordForm() {
  const { mutate, isPending, isSuccess, isError, error, reset } =
    useRequestPasswordResetMutation();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  });

  const onSubmit = (values: ForgotPasswordFormValues) => {
    const redirectTo =
      typeof window !== 'undefined'
        ? `${window.location.origin}${ROUTES.restablecerContrasena}`
        : ROUTES.restablecerContrasena;

    mutate({ email: values.email, redirectTo });
  };

  if (isSuccess) {
    return (
      <div className="space-y-5">
        <div
          role="status"
          className="flex items-start gap-3 rounded-input border border-primary/25 bg-primary/5 px-4 py-4 text-sm text-ink"
        >
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
          <div className="space-y-1">
            <p className="font-semibold text-primary-dark">Revisá tu correo electrónico</p>
            <p className="text-xs leading-relaxed text-ink-soft">
              Si existe una cuenta asociada a ese correo, vas a recibir un enlace para restablecer
              tu contraseña en los próximos minutos. Revisá también tu carpeta de spam.
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          <Button type="button" variant="outline" className="flex-1" onClick={() => reset()}>
            Probar con otro correo
          </Button>
          <Button asChild className="flex-1">
            <Link href={ROUTES.login}>Volver a iniciar sesión</Link>
          </Button>
        </div>

        <SupportContactBox />
      </div>
    );
  }

  const errorMessage =
    error instanceof PasswordResetRateLimitError
      ? error.message
      : 'No pudimos procesar tu solicitud. Intentá de nuevo en unos minutos.';

  return (
    <div className="space-y-5">
      <form onSubmit={handleSubmit(onSubmit)} className="w-full space-y-4">
        {isError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-input border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <p>{errorMessage}</p>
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

          <Button type="submit" disabled={isPending} className="w-full">
            {isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-label="Enviando enlace" />
            ) : (
              'Enviar enlace de recuperación'
            )}
          </Button>
        </FieldGroup>
      </form>

      <p className="text-center text-xs text-muted">
        ¿Recordaste tu contraseña?{' '}
        <Link href={ROUTES.login} className="font-semibold text-primary hover:underline">
          Iniciar sesión
        </Link>
      </p>

      <SupportContactBox />
    </div>
  );
}
