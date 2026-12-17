'use client';

import { useMutation } from '@tanstack/react-query';
import { UsuariosAdminRepositoryImpl } from '../../infrastructure/repositories/usuarios-admin.repository.impl';

const repository = new UsuariosAdminRepositoryImpl();

export function useResetPasswordAdminMutation() {
  return useMutation({
    mutationFn: (usuarioId: string) => repository.resetPasswordTemporal(usuarioId),
  });
}
