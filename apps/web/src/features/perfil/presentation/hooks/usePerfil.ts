'use client';

import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ObtenerPerfilUseCase } from '../../application/use-cases/obtener-perfil.use-case';
import { PerfilRepositoryImpl } from '../../infrastructure/repositories/perfil.repository.impl';

export const PERFIL_QUERY_KEY = ['perfil', 'me'] as const;

export function usePerfil(enabled = true) {
  const useCase = useMemo(() => new ObtenerPerfilUseCase(new PerfilRepositoryImpl()), []);

  return useQuery({
    queryKey: PERFIL_QUERY_KEY,
    queryFn: () => useCase.execute(),
    enabled,
  });
}
