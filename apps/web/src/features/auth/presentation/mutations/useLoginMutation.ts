'use client';

import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import type { LoginInput } from '@mi-alberdi/shared';
import { useAuthStore } from '@/core/store/auth.store';
import { LoginUseCase } from '../../application/use-cases/login.use-case';
import { resolvePostLoginRoute } from '../../domain/services/post-login-route';
import { AuthRepositoryImpl } from '../../infrastructure/repositories/auth.repository.impl';

interface UseLoginMutationOptions {
  /** Internal path to return to after a successful login (from `?returnUrl=`). */
  returnUrl?: string | null;
}

export function useLoginMutation({ returnUrl }: UseLoginMutationOptions = {}) {
  const router = useRouter();
  const setSession = useAuthStore((state) => state.setSession);
  const [isRedirecting, setIsRedirecting] = useState(false);

  const authRepository = new AuthRepositoryImpl();
  const loginUseCase = new LoginUseCase(authRepository);

  const mutation = useMutation({
    mutationFn: (credentials: LoginInput) => loginUseCase.execute(credentials),
    onSuccess: (session) => {
      const user = session.user.toDTO();
      setIsRedirecting(true);
      setSession(user);
      toast.success(`¡Bienvenido a Mi Alberdi, ${session.user.nombreCompleto}!`);
      router.replace(resolvePostLoginRoute(user.rol, returnUrl));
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
