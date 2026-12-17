'use client';

import { useState } from 'react';
import type {
  FieldErrors,
  UseFormRegister,
  UseFormSetValue,
  UseFormWatch,
} from 'react-hook-form';
import { cn } from '@/lib/utils';
import type { NegocioFormValues } from '../../domain/schemas/negocio-form.schema';

type CanalField =
  | 'telefono'
  | 'telefonoLinea'
  | 'emailContacto'
  | 'instagram'
  | 'facebookUrl'
  | 'tiktokHandle'
  | 'sitioWebUrl';

type VisibilidadField =
  | 'mostrarWhatsapp'
  | 'mostrarTelefono'
  | 'mostrarEmail'
  | 'mostrarInstagram'
  | 'mostrarFacebook'
  | 'mostrarTiktok'
  | 'mostrarSitioWeb';

interface CanalConfig {
  label: string;
  field: CanalField;
  flag: VisibilidadField;
  type?: 'text' | 'tel' | 'email' | 'url';
  placeholder: string;
}

const CANALES_CONTACTO: CanalConfig[] = [
  {
    label: 'WhatsApp',
    field: 'telefono',
    flag: 'mostrarWhatsapp',
    type: 'tel',
    placeholder: '+54 9 3865 12-3456',
  },
  {
    label: 'Teléfono',
    field: 'telefonoLinea',
    flag: 'mostrarTelefono',
    type: 'tel',
    placeholder: '03865 47-1234',
  },
  {
    label: 'Email de contacto',
    field: 'emailContacto',
    flag: 'mostrarEmail',
    type: 'email',
    placeholder: 'contacto@tunegocio.com.ar',
  },
  {
    label: 'Instagram',
    field: 'instagram',
    flag: 'mostrarInstagram',
    placeholder: '@tunegocio',
  },
  {
    label: 'Facebook',
    field: 'facebookUrl',
    flag: 'mostrarFacebook',
    type: 'url',
    placeholder: 'https://facebook.com/tunegocio',
  },
  {
    label: 'TikTok',
    field: 'tiktokHandle',
    flag: 'mostrarTiktok',
    placeholder: 'tunegocio',
  },
  {
    label: 'Sitio web',
    field: 'sitioWebUrl',
    flag: 'mostrarSitioWeb',
    type: 'url',
    placeholder: 'https://tunegocio.com.ar',
  },
];

interface ContactoVisibilidadSectionProps {
  register: UseFormRegister<NegocioFormValues>;
  watch: UseFormWatch<NegocioFormValues>;
  setValue: UseFormSetValue<NegocioFormValues>;
  errors: FieldErrors<NegocioFormValues>;
  esEdicion: boolean;
}

export function ContactoVisibilidadSection({
  register,
  watch,
  setValue,
  errors,
  esEdicion,
}: ContactoVisibilidadSectionProps) {
  const [editando, setEditando] = useState<Record<string, boolean>>(() =>
    // When creating a new business, open WhatsApp input directly so the required number is obvious.
    esEdicion ? ({} as Record<string, boolean>) : { telefono: true },
  );

  const toggleEditar = (field: CanalField) => {
    setEditando((prev) => ({ ...prev, [field]: !prev[field] }));
  };

  return (
    <section aria-labelledby="contacto-visibilidad-titulo" className="space-y-3">
      <div>
        <h2
          id="contacto-visibilidad-titulo"
          className="font-display text-lg font-semibold text-ink"
        >
          Datos de contacto y visibilidad pública
        </h2>
        <p className="text-xs text-muted sm:text-sm">
          Elegí qué canales se muestran en tu ficha pública. El email de contacto es independiente
          del email de tu cuenta.
        </p>
      </div>

      <div className="hidden grid-cols-[160px_minmax(0,1fr)_172px] gap-3 px-4 text-[11px] font-semibold uppercase tracking-wider text-muted sm:grid">
        <span>Canal</span>
        <span>Dato mostrado en ficha</span>
        <span className="text-right">Acciones</span>
      </div>

      <div className="space-y-2.5">
        {CANALES_CONTACTO.map(({ label, field, flag, type = 'text', placeholder }) => {
          const valor = watch(field);
          const visible = watch(flag);
          const errorMsg = errors[field]?.message;
          const estaEditando = Boolean(editando[field] || errorMsg);
          const tieneValor = Boolean(typeof valor === 'string' && valor.trim().length > 0);

          return (
            <div
              key={field}
              className="grid grid-cols-1 items-center overflow-hidden rounded-card border border-hairline bg-white sm:grid-cols-[160px_minmax(0,1fr)_172px]"
            >
              <div className="bg-surface-soft/50 px-4 py-3 text-sm font-semibold text-ink sm:h-full sm:flex sm:items-center sm:border-r sm:border-hairline">
                {label}
              </div>

              <div className="px-4 py-2.5 sm:py-2">
                {estaEditando ? (
                  <div className="space-y-1">
                    <input
                      type={type}
                      placeholder={placeholder}
                      aria-label={label}
                      aria-invalid={errorMsg ? true : undefined}
                      className={cn(
                        'flex w-full rounded-input border border-hairline bg-white px-3 py-1.5 text-sm text-ink placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary',
                        errorMsg && 'border-red-600',
                      )}
                      {...register(field)}
                    />
                    {errorMsg && (
                      <p role="alert" className="text-xs font-medium text-red-600">
                        {errorMsg}
                      </p>
                    )}
                  </div>
                ) : (
                  <span className={cn('block truncate text-sm', tieneValor ? 'text-ink' : 'text-muted')}>
                    {tieneValor ? valor : 'Sin configurar'}
                  </span>
                )}
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-hairline px-4 py-2.5 sm:border-t-0 sm:py-2">
                <button
                  type="button"
                  onClick={() => toggleEditar(field)}
                  className={cn(
                    'rounded-full border px-3 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary',
                    estaEditando
                      ? 'border-primary bg-cream-light text-primary'
                      : tieneValor
                        ? 'border-hairline bg-white text-ink hover:border-outline'
                        : 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100',
                  )}
                >
                  {estaEditando ? 'Listo' : tieneValor ? 'Editar' : 'Agregar'}
                </button>

                <button
                  type="button"
                  role="switch"
                  aria-checked={visible}
                  aria-label={`${visible ? 'Ocultar' : 'Mostrar'} ${label} en la ficha pública`}
                  onClick={() => setValue(flag, !visible, { shouldDirty: true })}
                  className={cn(
                    'min-w-[68px] rounded-full px-3 py-1 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary',
                    visible
                      ? 'bg-success text-white hover:bg-success/90'
                      : 'border border-hairline bg-surface-soft text-muted hover:text-ink',
                  )}
                >
                  {visible ? 'Visible' : 'Oculto'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
