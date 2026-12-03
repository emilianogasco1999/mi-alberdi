'use client';

import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { useAuthStore } from '@/core/store/auth.store';
import { AuthRepositoryImpl } from '../../infrastructure/repositories/auth.repository.impl';

export function useLogoutMutation() {
  const router = useRouter();
  const clearSession = useAuthStore((state) => state.clearSession);
  const [isRedirecting, setIsRedirecting] = useState(false);
  const authRepository = new AuthRepositoryImpl();

  const mutation = useMutation({
    mutationFn: () => authRepository.logout(),
    onSuccess: () => {
      setIsRedirecting(true);
      clearSession();
      toast.success('Sesión cerrada correctamente');
      router.replace('/');
    },
    onError: () => {
      // Incluso si la API falla, limpiamos la sesión localmente
      setIsRedirecting(true);
      clearSession();
      router.replace('/');
    },
  });

  return {
    ...mutation,
    isPending: mutation.isPending || isRedirecting,
  };
}
