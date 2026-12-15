'use client';

import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { SendVerificationEmailUseCase } from '../../application/use-cases/send-verification-email.use-case';
import { AuthRepositoryImpl } from '../../infrastructure/repositories/auth.repository.impl';

interface ResendVerificationVariables {
  email: string;
  callbackURL?: string;
}

export function useResendVerificationMutation() {
  const sendVerificationEmailUseCase = new SendVerificationEmailUseCase(new AuthRepositoryImpl());

  return useMutation({
    mutationFn: ({ email, callbackURL }: ResendVerificationVariables) =>
      sendVerificationEmailUseCase.execute(email, callbackURL),
    onSuccess: () => {
      toast.success('Te reenviamos el correo de verificación.');
    },
  });
}
