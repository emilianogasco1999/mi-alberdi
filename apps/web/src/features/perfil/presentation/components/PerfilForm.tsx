'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import type { UsuarioPublicoDto } from '@mi-alberdi/shared';
import { InputField } from '@/components/Form/InputField';
import { Button } from '@/components/ui/button';
import { FieldGroup } from '@/components/ui/field';
import { useActualizarPerfilMutation } from '../mutations/useActualizarPerfilMutation';
import {
  perfilFormSchema,
  toActualizarPerfilInput,
  type PerfilFormValues,
} from '../validation/perfil.validation';
import { ROL_LABELS } from './PerfilHeader';

interface PerfilFormProps {
  perfil: UsuarioPublicoDto;
}

export function PerfilForm({ perfil }: PerfilFormProps) {
  const {
    mutate: actualizarPerfil,
    isPending,
    isSuccess,
    isError,
    reset: resetMutation,
  } = useActualizarPerfilMutation();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<PerfilFormValues>({
    resolver: zodResolver(perfilFormSchema),
    defaultValues: {
      nombre: perfil.nombre,
      telefono: perfil.telefono ?? '',
    },
  });

  useEffect(() => {
    reset({
      nombre: perfil.nombre,
      telefono: perfil.telefono ?? '',
    });
  }, [perfil.nombre, perfil.telefono, reset]);

  const onSubmit = (values: PerfilFormValues) => {
    actualizarPerfil(toActualizarPerfilInput(values));
  };

  const rolLabel = ROL_LABELS[perfil.rol] ?? perfil.rol;

  return (
    <section className="flex h-full flex-col rounded-panel border border-hairline bg-white px-6 py-7">
      <div className="mb-4 space-y-1">
        <h2 className="font-display text-2xl font-bold leading-tight text-ink">
          Datos personales
        </h2>
        <p className="text-[11px] leading-snug text-muted">
          Actualizá tu nombre y teléfono de contacto. Tu correo y rol son de solo lectura.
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
          <InputField
            label="Nombre completo"
            type="text"
            autoComplete="name"
            placeholder="Tu nombre y apellido"
            disabled={isPending}
            error={errors.nombre?.message}
            {...register('nombre')}
          />

          <InputField
            label="Teléfono / WhatsApp"
            type="tel"
            autoComplete="tel"
            placeholder="+54 9 3865 12-3456"
            disabled={isPending}
            error={errors.telefono?.message}
            {...register('telefono')}
          />

          <InputField
            label="Correo electrónico (no editable)"
            type="email"
            value={perfil.email}
            readOnly
            disabled
            className="bg-surface-soft text-muted"
          />

          <InputField
            label="Rol de cuenta (no editable)"
            type="text"
            value={rolLabel}
            readOnly
            disabled
            className="bg-surface-soft text-muted"
          />
        </FieldGroup>

        <div className="mt-auto space-y-4 pt-2">
          {isSuccess && (
            <div
              role="status"
              className="flex items-center gap-2 rounded-input border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-primary-dark"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0 text-success" aria-hidden="true" />
              <span>Cambios guardados correctamente.</span>
            </div>
          )}

          {isError && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-input border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800"
            >
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>No pudimos guardar tus cambios. Intentá de nuevo en unos minutos.</span>
            </div>
          )}

          <Button type="submit" disabled={isPending || !isDirty} className="w-full">
            {isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Guardando cambios...
              </>
            ) : (
              'Guardar cambios'
            )}
          </Button>
        </div>
      </form>
    </section>
  );
}
