'use client';

import { useMemo } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import type { ActualizarPerfilInput } from '@mi-alberdi/shared';
import { useAuthStore } from '@/core/store/auth.store';
import { ActualizarPerfilUseCase } from '../../application/use-cases/actualizar-perfil.use-case';
import { PerfilRepositoryImpl } from '../../infrastructure/repositories/perfil.repository.impl';
import { PERFIL_QUERY_KEY } from '../hooks/usePerfil';

export function useActualizarPerfilMutation() {
  const queryClient = useQueryClient();
  const currentUser = useAuthStore((state) => state.user);
  const setSession = useAuthStore((state) => state.setSession);

  const useCase = useMemo(() => new ActualizarPerfilUseCase(new PerfilRepositoryImpl()), []);

  return useMutation({
    mutationFn: (input: ActualizarPerfilInput) => useCase.execute(input),
    onSuccess: (updatedPerfil) => {
      queryClient.setQueryData(PERFIL_QUERY_KEY, updatedPerfil);
      setSession({
        id: updatedPerfil.id,
        nombre: updatedPerfil.nombre,
        apellido: updatedPerfil.apellido ?? null,
        email: updatedPerfil.email,
        telefono: updatedPerfil.telefono ?? null,
        avatarUrl: updatedPerfil.avatarUrl ?? currentUser?.avatarUrl ?? null,
        rol: updatedPerfil.rol,
        puedeProbarPremium: updatedPerfil.puedeProbarPremium,
      });
      toast.success('Cambios guardados correctamente.');
    },
    onError: () => {
      toast.error('No pudimos guardar los cambios de tu perfil.');
    },
  });
}
