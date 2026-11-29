export const ZONA_POR_DEFECTO = 'Zona Juan Bautista Alberdi';

interface UbicacionConDireccion {
  direccionEscrita: string;
  barrio: string | null;
  mostrarDireccionExacta: boolean;
}

/**
 * Address that may be shown publicly. When the business does not want its exact location
 * exposed (e.g. a trade working from home) only the neighbourhood/zone is returned.
 */
export const getDireccionPublica = ({
  direccionEscrita,
  barrio,
  mostrarDireccionExacta,
}: UbicacionConDireccion): string => {
  if (mostrarDireccionExacta) return direccionEscrita;
  return barrio ? `Zona Barrio ${barrio}` : ZONA_POR_DEFECTO;
};
