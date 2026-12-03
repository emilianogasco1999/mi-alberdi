'use client';

import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import type { RegistroVecinoInput } from '@mi-alberdi/shared';
import { useAuthStore } from '@/core/store/auth.store';
import { RegisterUseCase } from '../../application/use-cases/register.use-case';
import { AuthRepositoryImpl } from '../../infrastructure/repositories/auth.repository.impl';
import { resolvePostLoginRoute } from '../../domain/services/post-login-route';

interface UseRegisterMutationOptions {
  /** Internal path to return to after a successful registration (from `?returnUrl=`). */
  returnUrl?: string | null;
}

export function useRegisterMutation({ returnUrl }: UseRegisterMutationOptions = {}) {
  const router = useRouter();
  const setSession = useAuthStore((state) => state.setSession);
  const [isRedirecting, setIsRedirecting] = useState(false);

  const registerUseCase = new RegisterUseCase(new AuthRepositoryImpl());

  const mutation = useMutation({
    mutationFn: (input: RegistroVecinoInput) => registerUseCase.execute(input),
    onSuccess: (session) => {
      setIsRedirecting(true);
      setSession(session.user.toDTO());
      toast.success(`¡Bienvenido a Mi Alberdi, ${session.user.nombreCompleto}!`);
      router.replace(resolvePostLoginRoute(session.user.rol, returnUrl));
    },
    onError: () => {
      setIsRedirecting(false);
    },
  });

  return {
    ...mutation,
    isPending: mutation.isPending || isRedirecting,
  };
}
