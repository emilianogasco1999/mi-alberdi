'use client';

import { useQuery } from '@tanstack/react-query';
import { AlertCircle, CheckCircle2, KeyRound, Loader2, ShieldCheck } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { authClient } from '@/lib/auth-client';
import { PasswordField } from '@/components/Form/PasswordField';
import { Button } from '@/components/ui/button';
import { FieldGroup } from '@/components/ui/field';
import { useCambiarContrasenaMutation } from '../mutations/useCambiarContrasenaMutation';
import {
  cambiarContrasenaSchema,
  type CambiarContrasenaFormValues,
} from '../validation/cambiar-contrasena.validation';

export function CambiarContrasenaForm() {
  const { data: accounts, isPending: isLoadingAccounts } = useQuery({
    queryKey: ['auth', 'accounts'],
    queryFn: async () => {
      const { data, error } = await authClient.listAccounts();
      if (error) throw error;
      return data ?? [];
    },
    staleTime: 60_000,
  });

  const hasCredentialAccount = accounts?.some((acc) => acc.providerId === 'credential') ?? true;
  const hasGoogleAccount = accounts?.some((acc) => acc.providerId === 'google') ?? false;
  const isGoogleOnly = Boolean(accounts && !hasCredentialAccount && hasGoogleAccount);

  const {
    mutate,
    isPending,
    isSuccess,
    isError,
    error,
    reset: resetMutation,
  } = useCambiarContrasenaMutation();

  const {
    register,
    handleSubmit,
    reset: resetForm,
    formState: { errors },
  } = useForm<CambiarContrasenaFormValues>({
    resolver: zodResolver(cambiarContrasenaSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
      revokeOtherSessions: false,
    },
  });

  const onSubmit = (values: CambiarContrasenaFormValues) => {
    mutate(
      {
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
        revokeOtherSessions: values.revokeOtherSessions,
      },
      {
        onSuccess: () => {
          resetForm();
        },
      },
    );
  };

  if (isLoadingAccounts) {
    return (
      <section
        aria-labelledby="cambiar-contrasena-titulo"
        className="max-w-xl rounded-panel border border-hairline bg-white p-6"
      >
        <div className="mb-4 space-y-2">
          <div className="h-5 w-40 animate-pulse rounded bg-hairline" />
          <div className="h-3.5 w-72 animate-pulse rounded bg-hairline" />
        </div>
        <div className="h-24 animate-pulse rounded-input bg-surface-faint" />
      </section>
    );
  }

  if (isGoogleOnly) {
    return (
      <section
        aria-labelledby="cambiar-contrasena-titulo"
        className="max-w-xl rounded-panel border border-hairline bg-white p-6"
      >
        <div className="mb-4">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-primary">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            Seguridad de la cuenta
          </span>
          <h2 id="cambiar-contrasena-titulo" className="mt-2 font-display text-lg font-bold text-ink">
            Contraseña de acceso
          </h2>
          <p className="mt-1 text-xs text-muted">
            Tu acceso está gestionado mediante tu cuenta de Google.
          </p>
        </div>

        <div className="flex items-start gap-3 rounded-input border border-primary/20 bg-primary/5 p-4 text-sm text-ink">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
          <div className="space-y-1">
            <p className="font-semibold text-ink">Tu cuenta está vinculada con Google</p>
            <p className="text-xs leading-relaxed text-muted">
              Iniciás sesión de forma segura con Google, por lo que no tenés una contraseña local
              asignada en Mi Alberdi.
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      aria-labelledby="cambiar-contrasena-titulo"
      className="max-w-xl rounded-panel border border-hairline bg-white p-6"
    >
      <div className="mb-5">
        <h2 id="cambiar-contrasena-titulo" className="font-display text-lg font-bold text-ink">
          Cambiar contraseña
        </h2>
        <p className="mt-1 text-xs text-muted">
          Ingresá tu contraseña actual para elegir una nueva. Te enviaremos un aviso por correo.
        </p>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        onChange={() => {
          if (isSuccess || isError) resetMutation();
        }}
        className="space-y-5"
        noValidate
      >
        <FieldGroup>
          <PasswordField
            label="Contraseña actual"
            autoComplete="current-password"
            placeholder="••••••••"
            disabled={isPending}
            error={errors.currentPassword?.message}
            {...register('currentPassword')}
          />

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

          <label className="flex cursor-pointer items-center gap-2.5 text-sm text-ink-soft">
            <input
              type="checkbox"
              disabled={isPending}
              className="h-4 w-4 rounded border-hairline accent-primary"
              {...register('revokeOtherSessions')}
            />
            <span>Cerrar sesión en otros dispositivos</span>
          </label>
        </FieldGroup>

        {isSuccess && (
          <div
            role="status"
            className="flex items-center gap-2 rounded-input border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-primary-dark"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0 text-success" aria-hidden="true" />
            <span>Contraseña actualizada correctamente.</span>
          </div>
        )}

        {isError && (
          <div
            role="alert"
            className="flex items-center gap-2 rounded-input border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              {error instanceof Error
                ? error.message
                : 'No pudimos actualizar tu contraseña. Intentá nuevamente.'}
            </span>
          </div>
        )}

        <Button type="submit" disabled={isPending}>
          {isPending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              Actualizando...
            </>
          ) : (
            <>
              <KeyRound className="h-4 w-4" aria-hidden="true" />
              Actualizar contraseña
            </>
          )}
        </Button>
      </form>
    </section>
  );
}
