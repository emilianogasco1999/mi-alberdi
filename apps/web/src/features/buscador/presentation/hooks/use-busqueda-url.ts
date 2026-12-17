'use client';

import { useCallback } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { parseTipoBusqueda, type TipoBusquedaHome } from '../../domain/constants/tipo-busqueda';

/** Search state lives in the URL (`?q=...&tipo=...&abierto=true&page=...`), so it is shareable and survives reloads. */
export function useBusquedaUrl() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const q = searchParams.get('q') ?? '';
  const tipo = parseTipoBusqueda(searchParams.get('tipo'));
  const abierto = searchParams.get('abierto') === 'true';
  const rawPage = Number(searchParams.get('page'));
  const page = Number.isInteger(rawPage) && rawPage > 1 ? rawPage : 1;

  const actualizar = useCallback(
    (nuevaQ: string, nuevoTipo: TipoBusquedaHome, nuevoAbierto: boolean = abierto) => {
      const params = new URLSearchParams();
      if (nuevaQ) params.set('q', nuevaQ);
      if (nuevoTipo !== 'todos') params.set('tipo', nuevoTipo);
      if (nuevoAbierto) params.set('abierto', 'true');

      const query = params.toString();
      router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
    },
    [router, pathname, abierto],
  );

  const cambiarPagina = useCallback(
    (nuevaPagina: number) => {
      const params = new URLSearchParams();
      if (q) params.set('q', q);
      if (tipo !== 'todos') params.set('tipo', tipo);
      if (abierto) params.set('abierto', 'true');
      if (nuevaPagina > 1) params.set('page', String(nuevaPagina));

      const query = params.toString();
      router.replace(query ? `${pathname}?${query}` : pathname, { scroll: true });
    },
    [router, pathname, q, tipo, abierto],
  );

  return { q, tipo, abierto, page, actualizar, cambiarPagina };
}
