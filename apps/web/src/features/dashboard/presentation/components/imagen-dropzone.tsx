'use client';

import { useEffect, useId, useState, type ChangeEvent, type DragEvent } from 'react';
import { ImagePlus, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  ACCEPT_IMAGEN,
  MAX_IMAGEN_MB,
} from '../../domain/constants/negocio-form';
import { validarImagen } from '../../domain/services/validar-imagen';

interface ImagenDropzoneProps {
  label: string;
  /** `logo` previews as a square, `banner` as a wide strip. */
  variante: 'logo' | 'banner';
  archivo: File | null;
  /** Image already saved on the business (edit mode). */
  urlActual?: string | null;
  disabled?: boolean;
  onChange: (archivo: File | null) => void;
}

export function ImagenDropzone({
  label,
  variante,
  archivo,
  urlActual,
  disabled,
  onChange,
}: ImagenDropzoneProps) {
  const inputId = useId();
  const errorId = `${inputId}-error`;
  const [error, setError] = useState<string | null>(null);
  const [arrastrando, setArrastrando] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);

  // Immediate preview with an object URL, released when the file changes or on unmount.
  useEffect(() => {
    if (!archivo) {
      setPreview(null);
      return;
    }
    const url = URL.createObjectURL(archivo);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [archivo]);

  const aceptar = (candidato: File | undefined) => {
    if (!candidato) return;
    const problema = validarImagen(candidato);
    setError(problema);
    if (!problema) onChange(candidato);
  };

  const alElegir = (evento: ChangeEvent<HTMLInputElement>) => {
    aceptar(evento.target.files?.[0]);
    evento.target.value = ''; // allows choosing the same file again after a removal
  };

  const alSoltar = (evento: DragEvent<HTMLLabelElement>) => {
    evento.preventDefault();
    setArrastrando(false);
    if (!disabled) aceptar(evento.dataTransfer.files?.[0]);
  };

  const imagen = preview ?? urlActual ?? null;
  const esLogo = variante === 'logo';

  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-xs font-medium text-muted">{label}</span>

      <div className="relative">
        <label
          htmlFor={inputId}
          onDragOver={(evento) => {
            evento.preventDefault();
            if (!disabled) setArrastrando(true);
          }}
          onDragLeave={() => setArrastrando(false)}
          onDrop={alSoltar}
          className={cn(
            'flex cursor-pointer flex-col items-center justify-center gap-1 overflow-hidden rounded-card border border-dashed border-outline bg-surface-faint text-center transition-colors focus-within:ring-2 focus-within:ring-primary hover:border-primary',
            esLogo ? 'h-36 w-36' : 'h-36 w-full',
            arrastrando && 'border-primary bg-cream-light',
            error && 'border-red-600',
            disabled && 'cursor-not-allowed opacity-50',
          )}
        >
          {imagen ? (
            // eslint-disable-next-line @next/next/no-img-element -- local preview / remote storage URL
            <img
              src={imagen}
              alt={`Vista previa de ${label.toLowerCase()}`}
              className="h-full w-full object-cover"
            />
          ) : (
            <>
              <ImagePlus className="h-6 w-6 text-muted" aria-hidden="true" />
              <span className="px-3 text-xs text-muted">
                Arrastrá una imagen o <span className="font-medium text-primary">elegila</span>
              </span>
              <span className="text-[11px] text-muted">
                JPG, PNG o WebP · máx. {MAX_IMAGEN_MB} MB
              </span>
            </>
          )}
          <input
            id={inputId}
            type="file"
            accept={ACCEPT_IMAGEN}
            disabled={disabled}
            onChange={alElegir}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? errorId : undefined}
            className="sr-only"
          />
        </label>

        {archivo && !disabled && (
          <button
            type="button"
            onClick={() => {
              setError(null);
              onChange(null);
            }}
            aria-label={`Quitar ${label.toLowerCase()} seleccionado`}
            className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-white text-ink shadow-sm transition-colors hover:bg-surface-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {error && (
        <p id={errorId} role="alert" className="text-xs font-medium text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
