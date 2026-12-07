/**
 * Accent classes for the rubro badge (DESIGN.md: five accents, used only on category badges).
 * Class names are written in full so Tailwind can detect them.
 */
const ACENTOS = {
  gastronomia: 'border-rubro-gastronomia text-rubro-gastronomia',
  servicios: 'border-rubro-servicios text-rubro-servicios',
  salud: 'border-rubro-salud text-rubro-salud',
  comercios: 'border-rubro-comercios text-rubro-comercios',
  profesionales: 'border-rubro-profesionales text-rubro-profesionales',
} as const;

const TEXTO_ACENTOS = {
  gastronomia: 'text-rubro-gastronomia',
  servicios: 'text-rubro-servicios',
  salud: 'text-rubro-salud',
  comercios: 'text-rubro-comercios',
  profesionales: 'text-rubro-profesionales',
} as const;

const NEUTRO = 'border-outline text-ink-soft';
const TEXTO_NEUTRO = 'text-ink-soft';

// Mapping of the real rubro slugs (seed) onto the five design accents.
const ACENTO_POR_RUBRO: Record<string, keyof typeof ACENTOS> = {
  gastronomia: 'gastronomia',
  'hogar-y-construccion': 'servicios',
  'transporte-y-automotor': 'servicios',
  'eventos-y-entretenimiento': 'servicios',
  'salud-y-bienestar': 'salud',
  'comercios-y-tiendas': 'comercios',
  'belleza-y-estetica': 'comercios',
  'profesionales-y-educacion': 'profesionales',
};

export function getAcentoRubro(rubroSlug: string): string {
  const acento = ACENTO_POR_RUBRO[rubroSlug];
  return acento ? ACENTOS[acento] : NEUTRO;
}

export function getColorTextoRubro(rubroSlug: string): string {
  const acento = ACENTO_POR_RUBRO[rubroSlug];
  return acento ? TEXTO_ACENTOS[acento] : TEXTO_NEUTRO;
}
