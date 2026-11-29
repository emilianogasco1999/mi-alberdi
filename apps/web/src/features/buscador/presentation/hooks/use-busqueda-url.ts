'use client';

import { useCallback } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { parseTipoBusqueda, type TipoBusquedaHome } from '../../domain/constants/tipo-busqueda';

/** Search state lives in the URL (`?q=...&tipo=...`), so it is shareable and survives reloads. */
export function useBusquedaUrl() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const q = searchParams.get('q') ?? '';
  const tipo = parseTipoBusqueda(searchParams.get('tipo'));

  const actualizar = useCallback(
    (nuevaQ: string, nuevoTipo: TipoBusquedaHome) => {
      const params = new URLSearchParams();
      if (nuevaQ) params.set('q', nuevaQ);
      if (nuevoTipo !== 'todos') params.set('tipo', nuevoTipo);

      const query = params.toString();
      router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
    },
    [router, pathname],
  );

  return { q, tipo, actualizar };
}
