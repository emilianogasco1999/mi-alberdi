import type { UbicacionPublicaDTO } from '@mi-alberdi/shared';

const CODIGO_PAIS_AR = '54';

/** Normalizes a free-form phone (spaces, dashes, parentheses) to `+54...` international format. */
export function normalizarTelefono(raw: string): string {
  const trimmed = raw.trim();
  const digitos = trimmed.replace(/\D/g, '');

  if (trimmed.startsWith('+')) return `+${digitos}`;
  if (digitos.startsWith(CODIGO_PAIS_AR)) return `+${digitos}`;
  return `+${CODIGO_PAIS_AR}${digitos.replace(/^0+/, '')}`;
}

export function buildTelUrl(raw: string | null | undefined): string | null {
  if (!raw?.trim()) return null;
  return `tel:${normalizarTelefono(raw)}`;
}

/** wa.me needs digits only, and Argentine mobiles need the `9` after the country code. */
export function buildWhatsappUrl(
  raw: string | null | undefined,
  mensaje?: string | null,
): string | null {
  if (!raw?.trim()) return null;
  let digitos = normalizarTelefono(raw).slice(1);
  if (digitos.startsWith(CODIGO_PAIS_AR) && !digitos.startsWith(`${CODIGO_PAIS_AR}9`)) {
    digitos = `${CODIGO_PAIS_AR}9${digitos.slice(CODIGO_PAIS_AR.length)}`;
  }

  const base = `https://wa.me/${digitos}`;
  return mensaje ? `${base}?text=${encodeURIComponent(mensaje)}` : base;
}

/** Accepts `@handle`, `handle` or a full instagram.com URL and returns a canonical profile URL. */
export function buildInstagramUrl(handle: string | null | undefined): string | null {
  if (!handle) return null;

  const limpio = handle
    .trim()
    .replace(/^https?:\/\/(www\.)?instagram\.com\//i, '')
    .replace(/^@/, '')
    .replace(/[/?#].*$/, '');

  return limpio ? `https://instagram.com/${encodeURIComponent(limpio)}` : null;
}

export function buildTiktokUrl(handle: string | null | undefined): string | null {
  if (!handle) return null;

  const limpio = handle
    .trim()
    .replace(/^https?:\/\/(www\.)?tiktok\.com\/@?/i, '')
    .replace(/^@/, '')
    .replace(/[/?#].*$/, '');

  return limpio ? `https://www.tiktok.com/@${encodeURIComponent(limpio)}` : null;
}

/** Accepts full URL, `facebook.com/page` without protocol, or a page handle. */
export function buildFacebookUrl(raw: string | null | undefined): string | null {
  if (!raw?.trim()) return null;
  const trimmed = raw.trim();

  if (/^https?:\/\//i.test(trimmed)) {
    try {
      const { protocol } = new URL(trimmed);
      return protocol === 'https:' || protocol === 'http:' ? trimmed : null;
    } catch {
      return null;
    }
  }

  if (/^[a-z][a-z0-9+.-]*:/i.test(trimmed)) {
    return null;
  }

  if (/^(?:www\.)?(?:facebook|fb)\.com\//i.test(trimmed)) {
    return `https://${trimmed}`;
  }

  const limpio = trimmed.replace(/^@/, '').replace(/[?#].*$/, '');
  return limpio ? `https://facebook.com/${encodeURIComponent(limpio)}` : null;
}

/** Uses coordinates when the API exposes them; otherwise searches by the (possibly masked) address. */
export function buildMapsUrl(ubicacion: UbicacionPublicaDTO): string | null {
  const tieneCoords =
    ubicacion.mostrarDireccionExacta && ubicacion.latitud !== null && ubicacion.longitud !== null;
  const direccion = ubicacion.direccionEscrita?.trim();

  if (!tieneCoords && !direccion) return null;

  const query = tieneCoords
    ? `${ubicacion.latitud},${ubicacion.longitud}`
    : `${direccion}, Juan Bautista Alberdi, Tucumán`;

  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

/**
 * Builds the Google Maps iframe embed URL.
 * Returns `null` when the business has no address or coordinates, and uses a wider zoom
 * when `mostrarDireccionExacta` is false so only the approximate zone is shown.
 */
export function buildMapsEmbedUrl(ubicacion: UbicacionPublicaDTO | undefined): string | null {
  if (!ubicacion) return null;

  const tieneCoords =
    ubicacion.mostrarDireccionExacta && ubicacion.latitud !== null && ubicacion.longitud !== null;
  const direccion = ubicacion.direccionEscrita?.trim();

  if (!tieneCoords && !direccion) return null;

  const query = tieneCoords
    ? `${ubicacion.latitud},${ubicacion.longitud}`
    : `${direccion}, Juan Bautista Alberdi, Tucumán`;
  const zoom = tieneCoords ? 16 : ubicacion.mostrarDireccionExacta ? 15 : 14;
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY?.trim();

  if (apiKey) {
    return `https://www.google.com/maps/embed/v1/place?key=${encodeURIComponent(apiKey)}&q=${encodeURIComponent(query)}&zoom=${zoom}`;
  }

  return `https://maps.google.com/maps?q=${encodeURIComponent(query)}&z=${zoom}&output=embed`;
}

export function getIniciales(nombre: string): string {
  return nombre
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((palabra) => palabra.charAt(0).toUpperCase())
    .join('');
}
