'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2 } from 'lucide-react';
import type { NegocioResponseDto } from '@mi-alberdi/shared';
import { InputField } from '@/components/Form/InputField';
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
import { useAuthStore } from '@/core/store/auth.store';
import { useUsuariosAdmin } from '@/features/admin/presentation/hooks/useUsuariosAdmin';
import { cn } from '@/lib/utils';
import { TIPOS_PERFIL_FORM } from '../../domain/constants/negocio-form';
import { negocioFormSchema, type NegocioFormValues } from '../../domain/schemas/negocio-form.schema';
import { useGuardarNegocio, useRubros } from '../hooks/use-negocios-gestion';
import { ContactoVisibilidadSection } from './contacto-visibilidad-section';
import { ImagenDropzone } from './imagen-dropzone';

interface NegocioFormProps {
  /** Present when editing; absent when creating a new business. */
  negocio?: NegocioResponseDto;
  /** Optional owner ID pre-selected when an admin creates a business from the Users tab. */
  initialPropietarioId?: string;
  /** Optional callback when rendered inside a modal; skips page navigation. */
  onSuccess?: () => void;
  /** Optional callback for modal cancel button. */
  onCancel?: () => void;
  /** Notifies parent when the form has unsaved edits. */
  onDirtyChange?: (dirty: boolean) => void;
}

const CAMPO =
  'flex w-full rounded-input border border-hairline bg-white px-3.5 py-[11px] text-base text-ink placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-50';

function MensajeError({ id, mensaje }: { id: string; mensaje?: string }) {
  if (!mensaje) return null;
  return (
    <p id={id} role="alert" className="text-xs font-medium text-red-600">
      {mensaje}
    </p>
  );
}

export function NegocioForm({
  negocio,
  initialPropietarioId,
  onSuccess,
  onCancel,
  onDirtyChange,
}: NegocioFormProps) {
  const router = useRouter();
  const esEdicion = Boolean(negocio);
  const esModal = Boolean(onSuccess || onCancel);
  const rol = useAuthStore((state) => state.user?.rol);
  const esAdminCrear = !esEdicion && rol === 'admin';
  const rutaCancelar = rol === 'vecino' ? '/' : '/dashboard';
  const { mutate: guardar, isPending } = useGuardarNegocio({ onSuccess });
  const rubros = useRubros();
  const usuariosAdmin = useUsuariosAdmin(esAdminCrear, { pagina: 1, limite: 50 });
  const [logo, setLogo] = useState<File | null>(null);
  const [banner, setBanner] = useState<File | null>(null);
  const [confirmarSalirAbierto, setConfirmarSalirAbierto] = useState(false);

  const {
    register,
    handleSubmit,
    setError,
    watch,
    setValue,
    formState: { errors, isDirty, isSubmitSuccessful },
  } = useForm<NegocioFormValues>({
    resolver: zodResolver(negocioFormSchema),
    defaultValues: {
      nombre: negocio?.nombreComercial ?? '',
      tipoPerfil: negocio?.tipoPerfil,
      rubroPrincipalId: negocio?.rubroPrincipalId ?? '',
      telefono: negocio?.telefono ?? '',
      telefonoLinea: negocio?.telefonoLinea ?? '',
      emailContacto: negocio?.emailContacto ?? '',
      direccion: negocio?.direccion ?? '',
      descripcion: negocio?.descripcion ?? '',
      instagram: negocio?.instagram ?? '',
      facebookUrl: negocio?.facebookUrl ?? '',
      tiktokHandle: negocio?.tiktokHandle ?? '',
      sitioWebUrl: negocio?.sitioWebUrl ?? '',
      mostrarWhatsapp: negocio?.mostrarWhatsapp ?? true,
      mostrarTelefono: negocio?.mostrarTelefono ?? true,
      mostrarEmail: negocio?.mostrarEmail ?? true,
      mostrarInstagram: negocio?.mostrarInstagram ?? true,
      mostrarFacebook: negocio?.mostrarFacebook ?? true,
      mostrarTiktok: negocio?.mostrarTiktok ?? true,
      mostrarSitioWeb: negocio?.mostrarSitioWeb ?? true,
      propietarioId: initialPropietarioId ?? '',
    },
  });

  const hayCambiosSinGuardar = (isDirty || Boolean(logo) || Boolean(banner)) && !isSubmitSuccessful;

  useEffect(() => {
    onDirtyChange?.(hayCambiosSinGuardar);
  }, [hayCambiosSinGuardar, onDirtyChange]);

  useEffect(() => {
    if (!hayCambiosSinGuardar) return;

    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = '';
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [hayCambiosSinGuardar]);

  const intentarCancelar = () => {
    if (hayCambiosSinGuardar) {
      setConfirmarSalirAbierto(true);
      return;
    }
    if (onCancel) {
      onCancel();
    } else {
      router.push(rutaCancelar);
    }
  };

  const confirmarDescartar = () => {
    setConfirmarSalirAbierto(false);
    if (onCancel) {
      onCancel();
    } else {
      router.push(rutaCancelar);
    }
  };

  const onSubmit = (values: NegocioFormValues) => {
    if (esAdminCrear && !values.propietarioId?.trim()) {
      setError('propietarioId', {
        type: 'manual',
        message: 'Elegí el usuario propietario del comercio',
      });
      return;
    }
    guardar({ id: negocio?.id, values, logo, banner });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="w-full" aria-busy={isPending}>
      {/* A disabled fieldset blocks every control while the images are uploading. */}
      <fieldset disabled={isPending} className="disabled:opacity-90">
        <legend className="sr-only">
          {esEdicion ? 'Editar negocio' : 'Datos del nuevo negocio'}
        </legend>

        <FieldGroup>

        {esAdminCrear && (
          <div className="flex flex-col gap-1.5">
            <label htmlFor="propietarioId" className="text-xs font-medium text-muted">
              Usuario propietario
            </label>
            <select
              id="propietarioId"
              aria-invalid={errors.propietarioId ? true : undefined}
              aria-describedby={errors.propietarioId ? 'propietario-error' : undefined}
              className={cn(CAMPO, errors.propietarioId && 'border-red-600')}
              {...register('propietarioId')}
            >
              <option value="">
                {usuariosAdmin.isPending
                  ? 'Cargando usuarios…'
                  : 'Elegí un usuario existente'}
              </option>
              {usuariosAdmin.data?.items.map((usuario) => (
                <option key={usuario.id} value={usuario.id}>
                  {usuario.nombre} ({usuario.email})
                </option>
              ))}
            </select>
            {usuariosAdmin.isError && (
              <p role="alert" className="text-xs font-medium text-red-600">
                No pudimos cargar los usuarios. Recargá la página.
              </p>
            )}
            {!usuariosAdmin.isPending && usuariosAdmin.data?.items.length === 0 && (
              <p className="text-xs text-muted">
                Todavía no hay usuarios registrados.{' '}
                <Link href="/dashboard?tab=usuarios" className="font-medium text-primary hover:underline">
                  Creá un usuario primero
                </Link>
                .
              </p>
            )}
            <MensajeError id="propietario-error" mensaje={errors.propietarioId?.message} />
          </div>
        )}

        <div className="space-y-1.5">
          <span id="tipo-label" className="text-xs font-medium text-muted">
            Tipo de negocio
          </span>
          <div
            role="radiogroup"
            aria-labelledby="tipo-label"
            aria-describedby={errors.tipoPerfil ? 'tipo-error' : undefined}
            className="grid gap-2 sm:grid-cols-2"
          >
            {TIPOS_PERFIL_FORM.map(({ value, label, hint }) => (
              <label key={value} className="cursor-pointer">
                <input
                  type="radio"
                  value={value}
                  className="peer sr-only"
                  {...register('tipoPerfil')}
                />
                <span className="flex flex-col rounded-card border border-hairline bg-white px-3.5 py-2.5 transition-colors hover:border-outline peer-checked:border-primary peer-checked:bg-cream-light peer-checked:ring-1 peer-checked:ring-primary peer-focus-visible:ring-2 peer-focus-visible:ring-primary">
                  <span className="text-sm font-medium text-ink">{label}</span>
                  <span className="text-xs text-muted">{hint}</span>
                </span>
              </label>
            ))}
          </div>
          <MensajeError id="tipo-error" mensaje={errors.tipoPerfil?.message} />
        </div>

        <InputField
          label="Nombre del negocio"
          placeholder="Ej: Panadería La Espiga"
          autoComplete="off"
          error={errors.nombre?.message}
          {...register('nombre')}
        />

        <div className="flex flex-col gap-1.5">
          <label htmlFor="rubro" className="text-xs font-medium text-muted">
            Rubro
          </label>
          <select
            id="rubro"
            aria-invalid={errors.rubroPrincipalId ? true : undefined}
            aria-describedby={errors.rubroPrincipalId ? 'rubro-error' : undefined}
            className={cn(CAMPO, errors.rubroPrincipalId && 'border-red-600')}
            {...register('rubroPrincipalId')}
          >
            <option value="">
              {rubros.isPending ? 'Cargando rubros…' : 'Elegí un rubro'}
            </option>
            {rubros.data?.map((rubro) => (
              <option key={rubro.id} value={rubro.id}>
                {rubro.nombre}
              </option>
            ))}
          </select>
          {rubros.isError && (
            <p role="alert" className="text-xs font-medium text-red-600">
              No pudimos cargar los rubros. Recargá la página.
            </p>
          )}
          <MensajeError id="rubro-error" mensaje={errors.rubroPrincipalId?.message} />
        </div>

        <ContactoVisibilidadSection
          register={register}
          watch={watch}
          setValue={setValue}
          errors={errors}
          esEdicion={esEdicion}
        />

        <InputField
          label="Dirección"
          placeholder="Calle y número"
          autoComplete="street-address"
          error={errors.direccion?.message}
          {...register('direccion')}
        />

        <div className="flex flex-col gap-1.5">
          <label htmlFor="descripcion" className="text-xs font-medium text-muted">
            Descripción (opcional)
          </label>
          <textarea
            id="descripcion"
            rows={4}
            placeholder="Contá qué ofrecés, desde cuándo trabajás, qué te hace distinto…"
            aria-invalid={errors.descripcion ? true : undefined}
            aria-describedby={errors.descripcion ? 'descripcion-error' : undefined}
            className={cn(CAMPO, 'resize-y', errors.descripcion && 'border-red-600')}
            {...register('descripcion')}
          />
          <MensajeError id="descripcion-error" mensaje={errors.descripcion?.message} />
        </div>

        <div className="grid gap-6 sm:grid-cols-[auto_1fr]">
          <ImagenDropzone
            label="Logo"
            variante="logo"
            archivo={logo}
            urlActual={negocio?.logoUrl}
            disabled={isPending}
            onChange={setLogo}
          />
          <ImagenDropzone
            label="Banner"
            variante="banner"
            archivo={banner}
            urlActual={negocio?.bannerUrl}
            disabled={isPending}
            onChange={setBanner}
          />
        </div>
        </FieldGroup>
      </fieldset>

      {esModal ? (
        <div className="mt-6 flex flex-col gap-2">
          <Button type="submit" disabled={isPending} className="w-full">
            {isPending ? (
              <Loader2
                className="h-4 w-4 animate-spin"
                aria-label={esEdicion ? 'Guardando cambios' : 'Publicando negocio'}
              />
            ) : esEdicion ? (
              'Guardar cambios'
            ) : (
              'Publicar negocio'
            )}
          </Button>
          {onCancel && (
            <Button
              type="button"
              variant="outline"
              disabled={isPending}
              onClick={intentarCancelar}
              className="w-full"
            >
              Cancelar
            </Button>
          )}
        </div>
      ) : (
        <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-hairline pt-6">
          <Button type="submit" disabled={isPending}>
            {isPending ? (
              <Loader2
                className="h-4 w-4 animate-spin"
                aria-label={esEdicion ? 'Guardando cambios' : 'Publicando negocio'}
              />
            ) : esEdicion ? (
              'Guardar cambios'
            ) : (
              'Publicar negocio'
            )}
          </Button>
          <Button type="button" variant="outline" disabled={isPending} onClick={intentarCancelar}>
            Cancelar
          </Button>
        </div>
      )}

      <Dialog open={confirmarSalirAbierto} onOpenChange={setConfirmarSalirAbierto}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Tenés cambios sin guardar</DialogTitle>
            <DialogDescription>
              Si salís ahora, se van a descartar las modificaciones que hiciste en el negocio.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setConfirmarSalirAbierto(false)}
            >
              Seguir editando
            </Button>
            <Button
              type="button"
              onClick={confirmarDescartar}
              className="bg-red-600 text-white hover:bg-red-700"
            >
              Descartar cambios
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </form>
  );
}
