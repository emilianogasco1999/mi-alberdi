'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { AlertCircle, KeyRound, Loader2, LogOut, ShieldAlert } from 'lucide-react';
import { toast } from 'sonner';
import {
  cambiarContrasenaSchema,
  type CambiarContrasenaInput,
} from '@mi-alberdi/shared';
import { useSession } from '@/lib/auth-client';
import { useAuthStore } from '@/core/store/auth.store';
import { PasswordField } from '@/components/Form/PasswordField';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { FieldGroup } from '@/components/ui/field';
import { useCambiarContrasenaMutation } from '@/features/perfil/presentation/mutations/useCambiarContrasenaMutation';
import { shouldShowMandatoryPasswordDialog } from '../../domain/services/mandatory-password-change';
import { useLogoutMutation } from '../mutations/useLogoutMutation';

type SessionUserWithFlag = {
  debeCambiarContrasena?: boolean | null;
};

export function MandatoryPasswordChangeDialog() {
  const { data: session, isPending: isSessionPending, refetch } = useSession();
  const storeUser = useAuthStore((state) => state.user);
  const setSession = useAuthStore((state) => state.setSession);
  const queryClient = useQueryClient();

  const sessionUser = session?.user as SessionUserWithFlag | undefined;
  const isOpen = shouldShowMandatoryPasswordDialog({
    sessionUser,
    isSessionPending,
    storeUser,
  });

  useEffect(() => {
    if (!isSessionPending && sessionUser && storeUser) {
      const serverFlag = Boolean(sessionUser.debeCambiarContrasena);
      if (Boolean(storeUser.debeCambiarContrasena) !== serverFlag) {
        setSession({
          ...storeUser,
          debeCambiarContrasena: serverFlag,
        });
      }
    }
  }, [isSessionPending, sessionUser, storeUser, setSession]);

  const {
    mutate: cambiarContrasena,
    isPending: isChanging,
    isError,
    error,
    reset: resetMutation,
  } = useCambiarContrasenaMutation();

  const { mutate: logout, isPending: isLoggingOut } = useLogoutMutation();

  const {
    register,
    handleSubmit,
    reset: resetForm,
    formState: { errors },
  } = useForm<CambiarContrasenaInput>({
    resolver: zodResolver(cambiarContrasenaSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  });

  const isBusy = isChanging || isLoggingOut;

  const onSubmit = (values: CambiarContrasenaInput) => {
    cambiarContrasena(
      {
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
        revokeOtherSessions: false,
      },
      {
        onSuccess: async () => {
          resetForm();
          if (storeUser) {
            setSession({
              ...storeUser,
              debeCambiarContrasena: false,
            });
          }
          await refetch();
          await queryClient.invalidateQueries();
          toast.success('Contraseña actualizada. Ya podés seguir navegando.');
        },
      },
    );
  };

  if (!isOpen) return null;

  return (
    <Dialog open={isOpen} onOpenChange={() => {}}>
      <DialogContent
        showCloseButton={false}
        onEscapeKeyDown={(e) => e.preventDefault()}
        onPointerDownOutside={(e) => e.preventDefault()}
        onInteractOutside={(e) => e.preventDefault()}
        className="sm:max-w-md"
      >
        <DialogHeader>
          <div className="mb-1 flex items-center gap-2 text-primary">
            <ShieldAlert className="h-5 w-5 shrink-0" aria-hidden="true" />
            <DialogTitle className="font-display text-xl">
              Cambiá tu contraseña para continuar
            </DialogTitle>
          </div>
          <DialogDescription>
            Tu cuenta fue creada o restablecida por un administrador. Por seguridad, elegí una
            contraseña personal que solo vos conozcas antes de usar la plataforma.
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={handleSubmit(onSubmit)}
          onChange={() => {
            if (isError) resetMutation();
          }}
          className="space-y-4"
          noValidate
        >
          <FieldGroup>
            <PasswordField
              label="Contraseña actual (temporal o asignada)"
              autoComplete="current-password"
              placeholder="Ingresá la contraseña que te dieron"
              disabled={isBusy}
              error={errors.currentPassword?.message}
              {...register('currentPassword')}
            />

            <PasswordField
              label="Nueva contraseña"
              autoComplete="new-password"
              placeholder="Mínimo 8 caracteres, letras y números"
              disabled={isBusy}
              error={errors.newPassword?.message}
              {...register('newPassword')}
            />

            <PasswordField
              label="Confirmar nueva contraseña"
              autoComplete="new-password"
              placeholder="Repetí tu nueva contraseña"
              disabled={isBusy}
              error={errors.confirmPassword?.message}
              {...register('confirmPassword')}
            />
          </FieldGroup>

          {isError && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-input border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-800"
            >
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                {error instanceof Error
                  ? error.message
                  : 'No pudimos actualizar tu contraseña. Intentá nuevamente.'}
              </span>
            </div>
          )}

          <DialogFooter className="pt-2 sm:justify-between">
            <Button
              type="button"
              variant="outline"
              disabled={isBusy}
              onClick={() => logout()}
            >
              {isLoggingOut ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Cerrando...
                </>
              ) : (
                <>
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  Cerrar sesión
                </>
              )}
            </Button>

            <Button type="submit" disabled={isBusy}>
              {isChanging ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Guardando...
                </>
              ) : (
                <>
                  <KeyRound className="h-4 w-4" aria-hidden="true" />
                  Guardar contraseña
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
