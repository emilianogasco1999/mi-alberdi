import type { TipoPerfilComercial } from '@mi-alberdi/shared';

export const TIPOS_BUSQUEDA = ['todos', 'comercios', 'oficios'] as const;
export type TipoBusquedaHome = (typeof TIPOS_BUSQUEDA)[number];

export const ETIQUETA_TIPO_BUSQUEDA: Record<TipoBusquedaHome, string> = {
  todos: 'Todos',
  comercios: 'Comercios',
  oficios: 'Oficios',
};

/**
 * The home offers three chips but the API has four profile types, so every business
 * stays reachable: shops and small ventures under "Comercios", trades and professionals
 * under "Oficios". `undefined` means "no filter".
 */
export const TIPOS_PERFIL_POR_TIPO: Record<TipoBusquedaHome, TipoPerfilComercial[] | undefined> = {
  todos: undefined,
  comercios: ['comercio', 'emprendimiento'],
  oficios: ['oficio', 'profesional'],
};

export const LIMITE_HOME = 6;
export const LIMITE_RESULTADOS = 12;

export function parseTipoBusqueda(valor: string | null | undefined): TipoBusquedaHome {
  return TIPOS_BUSQUEDA.find((tipo) => tipo === valor) ?? 'todos';
}
