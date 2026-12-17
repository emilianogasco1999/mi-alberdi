'use client';

import { useMutation } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { ROUTES } from '@/core/config/routes';
import { ResetPasswordUseCase } from '../../application/use-cases/reset-password.use-case';
import { AuthRepositoryImpl } from '../../infrastructure/repositories/auth.repository.impl';

const resetPasswordUseCase = new ResetPasswordUseCase(new AuthRepositoryImpl());

export function useResetPasswordMutation() {
  const router = useRouter();

  return useMutation({
    mutationFn: ({ token, newPassword }: { token: string; newPassword: string }) =>
      resetPasswordUseCase.execute(token, newPassword),
    onSuccess: () => {
      router.replace(ROUTES.loginRestablecida);
    },
  });
}
