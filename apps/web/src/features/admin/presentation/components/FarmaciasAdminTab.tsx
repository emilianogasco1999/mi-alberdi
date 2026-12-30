'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  AlertCircle,
  BriefcaseMedical,
  CheckCircle2,
  ExternalLink,
  MinusCircle,
  RefreshCw,
} from 'lucide-react';
import { toast } from 'sonner';
import type { ApiSuccessResponse, SincronizarFarmaciasTurnoResultadoDto } from '@mi-alberdi/shared';
import { apiClient } from '@/core/api/api.client';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const OPCIONES_DIAS = [7, 14] as const;

export function FarmaciasAdminTab() {
  const queryClient = useQueryClient();
  const [dias, setDias] = useState<number>(7);
  const [ultimoResultado, setUltimoResultado] =
    useState<SincronizarFarmaciasTurnoResultadoDto | null>(null);

  const sincronizarMutation = useMutation({
    mutationFn: async (cantidadDias: number) => {
      const { data } = await apiClient.post<
        ApiSuccessResponse<SincronizarFarmaciasTurnoResultadoDto>
      >('/farmacias-turno/sincronizar', { dias: cantidadDias });
      return data.data;
    },
    onSuccess: (resultado) => {
      setUltimoResultado(resultado);
      void queryClient.invalidateQueries({ queryKey: ['farmacias-turno'] });
      toast.success(
        `Sincronización lista: ${resultado.diasSincronizados} de ${resultado.diasSolicitados} días actualizados.`,
      );
    },
    onError: () => {
      toast.error('No pudimos sincronizar las farmacias de turno. Intentá nuevamente.');
    },
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-ink">Farmacias de turno (COFATUC)</h2>
          <p className="mt-0.5 max-w-xl text-xs text-muted">
            Precargá en PostgreSQL los turnos de Juan Bautista Alberdi para los próximos días. Los
            registros corregidos manualmente nunca se sobrescriben.
          </p>
        </div>

        <Button asChild variant="outline" size="sm">
          <Link href="/farmacias">
            Ver vista pública
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </Button>
      </div>

      <div className="rounded-card border border-hairline bg-cream-light/60 p-5 space-y-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-white">
              <BriefcaseMedical className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="space-y-0.5">
              <p className="text-sm font-semibold text-ink">Sincronización manual desde COFATUC</p>
              <p className="text-xs text-muted">
                Si un día todavía no está en la base, la web pública lo consulta automáticamente
                bajo demanda (cache-first).
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 sm:shrink-0">
            <div
              className="inline-flex rounded-full border border-hairline bg-white p-0.5"
              role="group"
              aria-label="Cantidad de días a sincronizar"
            >
              {OPCIONES_DIAS.map((opcion) => {
                const activo = dias === opcion;
                return (
                  <button
                    key={opcion}
                    type="button"
                    disabled={sincronizarMutation.isPending}
                    onClick={() => setDias(opcion)}
                    className={cn(
                      'rounded-full px-3 py-1.5 text-xs font-medium transition-colors',
                      activo ? 'bg-primary text-white' : 'text-ink-soft hover:text-primary',
                    )}
                  >
                    {opcion} días
                  </button>
                );
              })}
            </div>

            <Button
              type="button"
              size="sm"
              disabled={sincronizarMutation.isPending}
              onClick={() => sincronizarMutation.mutate(dias)}
            >
              <RefreshCw
                className={cn('h-4 w-4', sincronizarMutation.isPending && 'animate-spin')}
                aria-hidden="true"
              />
              {sincronizarMutation.isPending ? 'Sincronizando...' : 'Sincronizar ahora'}
            </Button>
          </div>
        </div>
      </div>

      {ultimoResultado ? (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-card border border-hairline bg-white p-3.5">
              <p className="text-xs text-muted">Días sincronizados</p>
              <p className="mt-1 font-display text-2xl font-bold text-ink">
                {ultimoResultado.diasSincronizados}
              </p>
            </div>
            <div className="rounded-card border border-hairline bg-white p-3.5">
              <p className="text-xs text-muted">Farmacias guardadas</p>
              <p className="mt-1 font-display text-2xl font-bold text-ink">
                {ultimoResultado.farmaciasGuardadas}
              </p>
            </div>
            <div className="rounded-card border border-hairline bg-white p-3.5">
              <p className="text-xs text-muted">Días sin datos</p>
              <p className="mt-1 font-display text-2xl font-bold text-ink">
                {ultimoResultado.diasOmitidos}
              </p>
            </div>
            <div className="rounded-card border border-hairline bg-white p-3.5">
              <p className="text-xs text-muted">Con error</p>
              <p className="mt-1 font-display text-2xl font-bold text-ink">
                {ultimoResultado.diasConError}
              </p>
            </div>
          </div>

          <div className="divide-y overflow-hidden rounded-card border border-hairline bg-white">
            {ultimoResultado.detalles.map((detalle) => (
              <div
                key={detalle.fecha}
                className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm"
              >
                <div className="flex items-center gap-2.5">
                  {detalle.estado === 'sincronizado' ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-success" aria-hidden="true" />
                  ) : detalle.estado === 'error' ? (
                    <AlertCircle className="h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
                  ) : (
                    <MinusCircle className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
                  )}
                  <span className="font-medium text-ink">{detalle.fecha}</span>
                </div>

                <div className="flex items-center gap-2 text-xs">
                  {detalle.estado === 'sincronizado' ? (
                    <span className="rounded-chip bg-emerald-50 px-2.5 py-0.5 font-medium text-success">
                      {detalle.cantidad} {detalle.cantidad === 1 ? 'farmacia' : 'farmacias'}
                    </span>
                  ) : detalle.estado === 'error' ? (
                    <span className="rounded-chip bg-red-50 px-2.5 py-0.5 font-medium text-red-700">
                      {detalle.error || 'Error al consultar'}
                    </span>
                  ) : (
                    <span className="rounded-chip bg-surface-faint px-2.5 py-0.5 font-medium text-muted">
                      Sin turnos publicados
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
