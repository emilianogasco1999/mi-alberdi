'use client';

import { useMemo } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { CrearUsuarioComercianteInput } from '@mi-alberdi/shared';
import { CrearComercianteUseCase } from '../../application/use-cases/crear-comerciante.use-case';
import { UsuariosAdminRepositoryImpl } from '../../infrastructure/repositories/usuarios-admin.repository.impl';

export function useCrearComercianteMutation() {
  const queryClient = useQueryClient();
  const useCase = useMemo(
    () => new CrearComercianteUseCase(new UsuariosAdminRepositoryImpl()),
    [],
  );

  return useMutation({
    mutationFn: (input: CrearUsuarioComercianteInput) => useCase.execute(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['admin', 'usuarios'] });
    },
  });
}
