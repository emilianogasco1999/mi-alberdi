'use client';

import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import type { ListarUsuariosParams } from '../../domain/repositories/usuarios-admin.repository.interface';
import { UsuariosAdminRepositoryImpl } from '../../infrastructure/repositories/usuarios-admin.repository.impl';

export function useUsuariosAdmin(
  enabled = true,
  params: ListarUsuariosParams = { pagina: 1, limite: 10 },
) {
  const repository = useMemo(() => new UsuariosAdminRepositoryImpl(), []);
  const { pagina = 1, limite = 10, q } = params;

  return useQuery({
    queryKey: ['admin', 'usuarios', pagina, limite, q ?? ''],
    queryFn: () => repository.listarUsuarios({ pagina, limite, q }),
    enabled,
  });
}
