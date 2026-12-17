import type { EstadoNegocio } from '@mi-alberdi/shared';

interface MensajeGuardadoInput {
  esEdicion: boolean;
  nombre: string;
  estado: EstadoNegocio;
}

/** Toast copy after saving a business, based on the status the API returned. */
export function mensajeGuardadoNegocio({ esEdicion, nombre, estado }: MensajeGuardadoInput): string {
  const enRevision = estado === 'pendiente';
  if (esEdicion) {
    return enRevision
      ? 'Cambios guardados. Tu negocio volvió a revisión y se publicará cuando un moderador lo apruebe.'
      : 'Cambios guardados';
  }
  return enRevision
    ? `"${nombre}" fue enviado a revisión. Se publicará cuando un moderador lo apruebe.`
    : `"${nombre}" ya está publicado`;
}
