'use client';

import { useMutation } from '@tanstack/react-query';
import { authClient } from '@/lib/auth-client';

interface CambiarContrasenaParams {
  currentPassword: string;
  newPassword: string;
  revokeOtherSessions: boolean;
}

export function useCambiarContrasenaMutation() {
  return useMutation({
    mutationFn: async ({
      currentPassword,
      newPassword,
      revokeOtherSessions,
    }: CambiarContrasenaParams) => {
      const { error } = await authClient.changePassword({
        currentPassword,
        newPassword,
        revokeOtherSessions,
      });

      if (error) {
        if (error.status === 429 || error.code === 'AUTH_RATE_LIMIT') {
          throw new Error('Demasiados intentos. Esperá unos minutos antes de volver a probar.');
        }
        if (error.status === 400 || error.code === 'INVALID_PASSWORD') {
          throw new Error('La contraseña actual es incorrecta.');
        }
        throw new Error('No pudimos actualizar tu contraseña. Intentá nuevamente.');
      }
    },
  });
}
