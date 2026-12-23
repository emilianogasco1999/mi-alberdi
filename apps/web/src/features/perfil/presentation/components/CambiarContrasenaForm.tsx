'use client';

import { useQuery } from '@tanstack/react-query';
import { AlertCircle, CheckCircle2, Loader2, ShieldCheck } from 'lucide-react';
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
        className="flex h-full flex-col rounded-panel border border-hairline bg-white px-6 py-7"
      >
        <div className="mb-4 space-y-2">
          <div className="h-6 w-44 animate-pulse rounded bg-hairline" />
          <div className="h-3.5 w-64 animate-pulse rounded bg-hairline" />
        </div>
        <div className="space-y-4 pt-2">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="space-y-1.5">
              <div className="h-3 w-32 animate-pulse rounded bg-hairline" />
              <div className="h-11 animate-pulse rounded-input bg-surface-soft" />
            </div>
          ))}
        </div>
        <div className="mt-auto pt-4">
          <div className="h-11 animate-pulse rounded-full bg-hairline" />
        </div>
      </section>
    );
  }

  if (isGoogleOnly) {
    return (
      <section
        aria-labelledby="cambiar-contrasena-titulo"
        className="flex h-full flex-col rounded-panel border border-hairline bg-white px-6 py-7"
      >
        <div className="mb-4 space-y-1.5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-primary">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            Seguridad de la cuenta
          </span>
          <h2
            id="cambiar-contrasena-titulo"
            className="font-display text-2xl font-bold leading-tight text-ink"
          >
            Seguridad y contraseña
          </h2>
          <p className="text-[11px] leading-snug text-muted">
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
      className="flex h-full flex-col rounded-panel border border-hairline bg-white px-6 py-7"
    >
      <div className="mb-4 space-y-1">
        <h2
          id="cambiar-contrasena-titulo"
          className="font-display text-2xl font-bold leading-tight text-ink"
        >
          Seguridad y contraseña
        </h2>
        <p className="text-[11px] leading-snug text-muted">
          Te enviaremos un correo de aviso cada vez que actualices tu contraseña.
        </p>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        onChange={() => {
          if (isSuccess || isError) resetMutation();
        }}
        className="flex flex-1 flex-col gap-4"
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
            placeholder="••••••••"
            hint="Mínimo 8 caracteres, al menos 1 letra y 1 número."
            disabled={isPending}
            error={errors.newPassword?.message}
            {...register('newPassword')}
          />

          <PasswordField
            label="Confirmar nueva contraseña"
            autoComplete="new-password"
            placeholder="••••••••"
            disabled={isPending}
            error={errors.confirmPassword?.message}
            {...register('confirmPassword')}
          />

          <label className="flex cursor-pointer items-center gap-2.5 text-xs font-medium text-ink-soft">
            <input
              type="checkbox"
              disabled={isPending}
              className="h-4 w-4 rounded border-hairline accent-primary"
              {...register('revokeOtherSessions')}
            />
            <span>Cerrar sesión en los demás dispositivos</span>
          </label>
        </FieldGroup>

        <div className="mt-auto space-y-4 pt-2">
          {isSuccess && (
            <div
              role="status"
              className="flex items-center gap-2 rounded-input border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-primary-dark"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0 text-success" aria-hidden="true" />
              <span>Contraseña actualizada correctamente.</span>
            </div>
          )}

          {isError && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-input border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800"
            >
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                {error instanceof Error
                  ? error.message
                  : 'No pudimos actualizar tu contraseña. Intentá nuevamente.'}
              </span>
            </div>
          )}

          <Button type="submit" disabled={isPending} className="w-full">
            {isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Actualizando...
              </>
            ) : (
              'Actualizar contraseña'
            )}
          </Button>

          <a
            href="https://wa.me/5493865000000"
            target="_blank"
            rel="noopener noreferrer"
            className="block text-center text-xs font-medium text-primary hover:underline"
          >
            ¿Problemas con tu contraseña? Contactar soporte por WhatsApp
          </a>
        </div>
      </form>
    </section>
  );
}
