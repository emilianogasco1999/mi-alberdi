'use client';

import { useMutation } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import type { RegistroVecinoInput } from '@mi-alberdi/shared';
import { useAuthStore } from '@/core/store/auth.store';
import { RegisterUseCase } from '../../application/use-cases/register.use-case';
import { AuthRepositoryImpl } from '../../infrastructure/repositories/auth.repository.impl';

export function useRegisterMutation() {
  const router = useRouter();
  const setSession = useAuthStore((state) => state.setSession);

  const registerUseCase = new RegisterUseCase(new AuthRepositoryImpl());

  return useMutation({
    mutationFn: (input: RegistroVecinoInput) => registerUseCase.execute(input),
    onSuccess: (session) => {
      setSession(session.user.toDTO());
      toast.success(`¡Bienvenido a Mi Alberdi, ${session.user.nombreCompleto}!`);
      router.push('/');
    },
  });
}
