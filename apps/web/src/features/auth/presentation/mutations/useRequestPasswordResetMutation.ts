'use client';

import { useMutation } from '@tanstack/react-query';
import { RequestPasswordResetUseCase } from '../../application/use-cases/request-password-reset.use-case';
import { AuthRepositoryImpl } from '../../infrastructure/repositories/auth.repository.impl';

const requestPasswordResetUseCase = new RequestPasswordResetUseCase(new AuthRepositoryImpl());

export function useRequestPasswordResetMutation() {
  return useMutation({
    mutationFn: ({ email, redirectTo }: { email: string; redirectTo: string }) =>
      requestPasswordResetUseCase.execute(email, redirectTo),
  });
}
