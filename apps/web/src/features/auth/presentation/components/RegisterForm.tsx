'use client';

import { AlertCircle, Loader2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { InputField } from '@/components/Form/InputField';
import { PasswordField } from '@/components/Form/PasswordField';
import { Button } from '@/components/ui/button';
import { FieldGroup } from '@/components/ui/field';
import { EmailAlreadyRegisteredError } from '../../domain/errors/auth.errors';
import { resolveOAuthErrorMessage } from '../../domain/services/oauth-error-message';
import { useRegisterMutation } from '../mutations/useRegisterMutation';
import { registroVecinoSchema, type RegisterFormValues } from '../validation/register.validation';

const GENERIC_ERROR_MESSAGE = 'No pudimos crear tu cuenta. Intentá de nuevo en unos minutos.';

interface RegisterFormProps {
  returnUrl?: string | null;
  oauthError?: string | null;
}

export function RegisterForm({ returnUrl, oauthError }: RegisterFormProps) {
  const { mutate: registerUser, isPending, isError, error: registerError } = useRegisterMutation({ returnUrl });
  const oauthErrorMessage = resolveOAuthErrorMessage(oauthError);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registroVecinoSchema),
    defaultValues: { name: '', email: '', password: '', confirmPassword: '' },
  });

  const emailTaken = registerError instanceof EmailAlreadyRegisteredError;
  const errorMessage = emailTaken ? registerError.message : GENERIC_ERROR_MESSAGE;

  return (
    <form onSubmit={handleSubmit((values) => registerUser(values))} className="w-full space-y-4" noValidate>
      {(isError || oauthErrorMessage) && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-input border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p>{isError ? errorMessage : oauthErrorMessage}</p>
        </div>
      )}

      <FieldGroup>
        <InputField
          label="Nombre completo"
          type="text"
          autoComplete="name"
          placeholder="Tu nombre y apellido"
          disabled={isPending}
          error={errors.name?.message}
          {...register('name')}
        />

        <InputField
          label="Correo electrónico"
          type="email"
          autoComplete="email"
          placeholder="tu@correo.com"
          disabled={isPending}
          error={errors.email?.message ?? (emailTaken ? errorMessage : undefined)}
          {...register('email')}
        />

        <PasswordField
          label="Contraseña"
          autoComplete="new-password"
          placeholder="••••••••"
          hint="Mínimo 8 caracteres"
          disabled={isPending}
          error={errors.password?.message}
          {...register('password')}
        />

        <PasswordField
          label="Confirmar contraseña"
          autoComplete="new-password"
          placeholder="••••••••"
          disabled={isPending}
          error={errors.confirmPassword?.message}
          {...register('confirmPassword')}
        />

        <p className="text-xs text-muted">Al crear tu cuenta, aceptás los Términos y Condiciones.</p>

        <Button type="submit" disabled={isPending} className="w-full">
          {isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-label="Creando cuenta" />
          ) : (
            'Crear cuenta'
          )}
        </Button>
      </FieldGroup>
    </form>
  );
}
