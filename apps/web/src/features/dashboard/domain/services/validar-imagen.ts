import {
  EXTENSIONES_IMAGEN,
  MAX_IMAGEN_BYTES,
  MAX_IMAGEN_MB,
} from '../constants/negocio-form';

/**
 * Client-side pre-check so the user gets instant feedback. The API stays the authority:
 * it also verifies the real file signature, which the browser cannot do reliably.
 */
export function validarImagen(archivo: File): string | null {
  const nombre = archivo.name.toLowerCase();
  const extensionValida = EXTENSIONES_IMAGEN.some((extension) => nombre.endsWith(extension));

  if (!extensionValida) {
    return 'Formato no permitido. Subí una imagen .jpg, .jpeg, .png o .webp.';
  }
  if (archivo.size > MAX_IMAGEN_BYTES) {
    return `La imagen supera el máximo de ${MAX_IMAGEN_MB} MB.`;
  }
  return null;
}
