'use client';

import Link from 'next/link';
import { AlertCircle, KeyRound, Loader2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ROUTES } from '@/core/config/routes';
import { PasswordField } from '@/components/Form/PasswordField';
import { Button } from '@/components/ui/button';
import { FieldGroup } from '@/components/ui/field';
import {
  InvalidResetTokenError,
  PasswordResetRateLimitError,
} from '../../domain/errors/auth.errors';
import { useResetPasswordMutation } from '../mutations/useResetPasswordMutation';
import {
  resetPasswordSchema,
  type ResetPasswordFormValues,
} from '../validation/password-recovery.validation';
import { SupportContactBox } from './SupportContactBox';

interface ResetPasswordFormProps {
  token?: string | null;
  urlError?: string | null;
}

export function ResetPasswordForm({ token, urlError }: ResetPasswordFormProps) {
  const { mutate, isPending, isError, error } = useResetPasswordMutation();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      newPassword: '',
      confirmPassword: '',
    },
  });

  const isInvalidOrExpired =
    Boolean(urlError) || !token || error instanceof InvalidResetTokenError;

  if (isInvalidOrExpired) {
    return (
      <div className="space-y-5">
        <div
          role="alert"
          className="flex items-start gap-3 rounded-input border border-red-200 bg-red-50 px-4 py-4 text-sm text-red-900"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-700" aria-hidden="true" />
          <div className="space-y-1">
            <p className="font-semibold">El enlace venció o no es válido</p>
            <p className="text-xs leading-relaxed text-red-800">
              Los enlaces de recuperación son de un solo uso y vencen después de 1 hora. Pedí un
              nuevo enlace para elegir tu contraseña.
            </p>
          </div>
        </div>

        <Button asChild className="w-full">
          <Link href={ROUTES.olvideContrasena}>Pedir un nuevo enlace</Link>
        </Button>

        <p className="text-center text-xs text-muted">
          <Link href={ROUTES.login} className="font-semibold text-primary hover:underline">
            Volver a iniciar sesión
          </Link>
        </p>

        <SupportContactBox />
      </div>
    );
  }

  const onSubmit = (values: ResetPasswordFormValues) => {
    mutate({ token, newPassword: values.newPassword });
  };

  const errorMessage =
    error instanceof PasswordResetRateLimitError
      ? error.message
      : 'No pudimos guardar tu nueva contraseña. Intentá de nuevo en unos minutos.';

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
          <PasswordField
            label="Nueva contraseña"
            autoComplete="new-password"
            placeholder="Mínimo 8 caracteres, letras y números"
            disabled={isPending}
            error={errors.newPassword?.message}
            {...register('newPassword')}
          />

          <PasswordField
            label="Confirmar nueva contraseña"
            autoComplete="new-password"
            placeholder="Repetí tu nueva contraseña"
            disabled={isPending}
            error={errors.confirmPassword?.message}
            {...register('confirmPassword')}
          />

          <Button type="submit" disabled={isPending} className="w-full">
            {isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-label="Guardando contraseña" />
            ) : (
              <>
                <KeyRound className="h-4 w-4" aria-hidden="true" />
                Guardar nueva contraseña
              </>
            )}
          </Button>
        </FieldGroup>
      </form>

      <SupportContactBox />
    </div>
  );
}
