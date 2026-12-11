import type { EstadoNegocio, TipoPerfilComercial } from '@mi-alberdi/shared';

export const MAX_IMAGEN_BYTES = 2 * 1024 * 1024;
export const MAX_IMAGEN_MB = 2;
export const EXTENSIONES_IMAGEN = ['.jpg', '.jpeg', '.png', '.webp'] as const;
/** Value for the native `accept` attribute of the file inputs. */
export const ACCEPT_IMAGEN = EXTENSIONES_IMAGEN.join(',');

export const TIPOS_PERFIL_FORM: Array<{ value: TipoPerfilComercial; label: string; hint: string }> = [
  { value: 'comercio', label: 'Comercio', hint: 'Local con atención al público' },
  { value: 'oficio', label: 'Oficio', hint: 'Plomería, electricidad, gas…' },
  { value: 'profesional', label: 'Profesional', hint: 'Servicios con matrícula' },
  { value: 'emprendimiento', label: 'Emprendimiento', hint: 'Venta desde casa o por pedido' },
];

export const ESTADO_NEGOCIO: Record<EstadoNegocio, { label: string; clases: string }> = {
  activo: { label: 'Activo', clases: 'border-success text-success' },
  pendiente: { label: 'En revisión', clases: 'border-rubro-comercios text-rubro-comercios' },
  rechazado: { label: 'Rechazado', clases: 'border-rubro-gastronomia text-rubro-gastronomia' },
  pausado: { label: 'Pausado', clases: 'border-rubro-comercios text-rubro-comercios' },
  borrador: { label: 'Borrador', clases: 'border-outline text-ink-soft' },
  suspendido: { label: 'Suspendido', clases: 'border-rubro-gastronomia text-rubro-gastronomia' },
};
