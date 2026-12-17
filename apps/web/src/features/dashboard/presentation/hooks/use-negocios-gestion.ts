'use client';

import { useState, useTransition } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { ROUTES } from '@/core/config/routes';
import { revalidateNegocioPublico } from '../actions/revalidate-negocio.action';
import {
  GuardarNegocioUseCase,
  ListarMisNegociosUseCase,
  ListarRubrosUseCase,
} from '../../application/use-cases/negocios-gestion.use-cases';
import { mensajeGuardadoNegocio } from '../../domain/services/mensaje-guardado-negocio';
import { NegocioApiError } from '../../domain/errors/negocio-api-error';
import type { GuardarNegocioInput } from '../../domain/repositories/negocios-gestion.repository.interface';
import { NegociosGestionRepositoryImpl } from '../../infrastructure/repositories/negocios-gestion.repository.impl';

const repository = new NegociosGestionRepositoryImpl();
const listarMisNegocios = new ListarMisNegociosUseCase(repository);
const listarRubros = new ListarRubrosUseCase(repository);
const guardarNegocio = new GuardarNegocioUseCase(repository);

export const MIS_NEGOCIOS_KEY = ['mis-negocios'] as const;

export function useMisNegocios() {
  return useQuery({
    queryKey: MIS_NEGOCIOS_KEY,
    queryFn: ({ signal }) => listarMisNegocios.execute(signal),
  });
}

export function useRubros() {
  return useQuery({
    queryKey: ['rubros'],
    queryFn: ({ signal }) => listarRubros.execute(signal),
    staleTime: 60 * 60 * 1000,
  });
}

/** Creates or edits a business, then refreshes the lists and runs optional callback or returns to dashboard. */
export function useGuardarNegocio(options?: { onSuccess?: () => void }) {
  const queryClient = useQueryClient();
  const router = useRouter();
  const [isRedirecting, setIsRedirecting] = useState(false);
  const [isTransitionPending, startTransition] = useTransition();

  const mutation = useMutation({
    mutationFn: (input: GuardarNegocioInput) => guardarNegocio.execute(input),
    onSuccess: async (negocio, { id }) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: MIS_NEGOCIOS_KEY }),
        queryClient.invalidateQueries({ queryKey: ['admin', 'negocios-activos'] }),
        queryClient.invalidateQueries({ queryKey: ['admin', 'usuarios'] }),
        revalidateNegocioPublico(negocio.slug).catch(() => undefined),
      ]);
      toast.success(
        mensajeGuardadoNegocio({
          esEdicion: Boolean(id),
          nombre: negocio.nombreComercial,
          estado: negocio.estado,
        }),
      );
      router.refresh();
      if (options?.onSuccess) {
        options.onSuccess();
      } else {
        setIsRedirecting(true);
        startTransition(() => {
          router.push(ROUTES.dashboard);
        });
      }
    },
    onError: (error: unknown) => {
      setIsRedirecting(false);
      // API messages are already user-facing Spanish (file too large, invalid format, rubro...).
      toast.error(
        error instanceof NegocioApiError
          ? error.message
          : 'No pudimos guardar el negocio. Intentá de nuevo.',
      );
    },
  });

  return {
    ...mutation,
    isPending: mutation.isPending || isRedirecting || isTransitionPending,
  };
}
