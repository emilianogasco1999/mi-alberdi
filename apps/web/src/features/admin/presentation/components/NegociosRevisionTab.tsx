'use client';

import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  resolverRevisionNegocioSchema,
  type ApiSuccessResponse,
  type ListadoPaginadoDTO,
  type NegocioEnRevisionDTO,
  type NegocioRevisadoDTO,
  type ResolverRevisionNegocioInput,
} from '@mi-alberdi/shared';
import { apiClient } from '@/core/api/api.client';
import { parseApiError } from '@/core/api/api-error';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Pagination } from '@/components/ui/pagination';
import { ScrollableList } from '@/components/ui/scrollable-list';
import { ListRowSkeleton } from '@/components/ui/skeleton';

const LIMITE_POR_PAGINA = 10;
const QUERY_KEY = ['admin', 'negocios-revision'] as const;

const formatoFecha = new Intl.DateTimeFormat('es-AR', { dateStyle: 'medium' });

export function NegociosRevisionTab() {
  const queryClient = useQueryClient();
  const [pagina, setPagina] = useState(1);
  const [aRechazar, setARechazar] = useState<NegocioEnRevisionDTO | null>(null);
  const [motivo, setMotivo] = useState('');
  const [motivoError, setMotivoError] = useState<string | null>(null);

  const listadoQuery = useQuery({
    queryKey: [...QUERY_KEY, pagina],
    queryFn: async () => {
      const { data } = await apiClient.get<
        ApiSuccessResponse<ListadoPaginadoDTO<NegocioEnRevisionDTO>>
      >('/moderacion/negocios', {
        params: { pagina, limite: LIMITE_POR_PAGINA, estado: 'pendiente' },
      });
      return data.data;
    },
  });

  const cerrarRechazo = () => {
    setARechazar(null);
    setMotivo('');
    setMotivoError(null);
  };

  const refrescar = () => {
    void queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    void queryClient.invalidateQueries({ queryKey: ['admin', 'negocios-activos'] });
  };

  const resolverMutation = useMutation({
    mutationFn: async ({ id, body }: { id: string; body: ResolverRevisionNegocioInput }) => {
      const { data } = await apiClient.patch<ApiSuccessResponse<NegocioRevisadoDTO>>(
        `/moderacion/negocios/${id}/resolver`,
        body,
      );
      return data.data;
    },
    onSuccess: (_data, { body }) => {
      toast.success(body.decision === 'aprobar' ? 'Negocio aprobado.' : 'Negocio rechazado.');
      cerrarRechazo();
      refrescar();
    },
    onError: (error) => {
      if (parseApiError(error).status === 409) {
        toast.error('Otro revisor ya resolvió este negocio. Actualizamos el listado.');
        cerrarRechazo();
        refrescar();
        return;
      }
      toast.error('No pudimos resolver el negocio. Intentá de nuevo.');
    },
  });

  const handleConfirmarRechazo = () => {
    if (!aRechazar) return;
    const parsed = resolverRevisionNegocioSchema.safeParse({ decision: 'rechazar', motivo });
    if (!parsed.success) {
      setMotivoError(parsed.error.issues[0]?.message ?? 'El motivo no es válido');
      return;
    }
    setMotivoError(null);
    resolverMutation.mutate({ id: aRechazar.id, body: parsed.data });
  };

  const items = listadoQuery.data?.items ?? [];
  const paginacion = listadoQuery.data?.paginacion;
  const pending = resolverMutation.isPending;

  return (
    <div className="space-y-4">
      <h2 className="text-sm font-semibold text-ink">
        Negocios por revisar ({paginacion?.total ?? items.length})
      </h2>

      {listadoQuery.isPending ? (
        <ListRowSkeleton count={5} label="Cargando negocios por revisar" />
      ) : listadoQuery.isError ? (
        <div
          role="alert"
          className="space-y-3 rounded-card border border-hairline bg-surface-faint px-6 py-10 text-center"
        >
          <p className="text-sm font-medium text-ink">No pudimos cargar los negocios por revisar.</p>
          <Button type="button" variant="outline" size="sm" onClick={() => listadoQuery.refetch()}>
            Reintentar
          </Button>
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-card border border-hairline bg-surface-faint px-6 py-10 text-center">
          <p className="text-sm font-medium text-ink">No hay negocios esperando revisión.</p>
          <p className="mt-1 text-xs text-muted">
            Cuando un comerciante cree un negocio, aparecerá acá para que lo apruebes o rechaces.
          </p>
        </div>
      ) : (
        <>
          <ScrollableList>
            {items.map((negocio) => (
              <div
                key={negocio.id}
                className="flex flex-col gap-3 rounded-card border border-hairline bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 space-y-0.5">
                  <h3 className="truncate text-sm font-semibold text-ink">
                    {negocio.nombreComercial}
                  </h3>
                  <p className="truncate text-xs text-muted">
                    {negocio.tipoPerfil} · {negocio.rubroNombre} · Alta:{' '}
                    {formatoFecha.format(new Date(negocio.creadoEn))}
                  </p>
                  <p className="truncate text-xs text-muted">
                    Propietario: {negocio.propietarioNombre} ({negocio.propietarioEmail})
                  </p>
                  <p className="truncate text-xs text-muted">
                    WhatsApp: {negocio.whatsappPrincipal}
                    {negocio.direccionPrincipal ? ` · ${negocio.direccionPrincipal}` : ''}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2.5">
                  <Button
                    type="button"
                    size="sm"
                    disabled={pending}
                    onClick={() =>
                      resolverMutation.mutate({ id: negocio.id, body: { decision: 'aprobar' } })
                    }
                  >
                    Aprobar
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={pending}
                    onClick={() => {
                      setARechazar(negocio);
                      setMotivo('');
                      setMotivoError(null);
                    }}
                    className="border-red-300 text-red-600 hover:border-red-400 hover:bg-red-50"
                  >
                    Rechazar
                  </Button>
                </div>
              </div>
            ))}
          </ScrollableList>

          {paginacion && (
            <Pagination
              pagina={paginacion.pagina}
              totalPaginas={paginacion.totalPaginas}
              total={paginacion.total}
              limite={paginacion.limite}
              onPageChange={setPagina}
            />
          )}
        </>
      )}

      <Dialog
        open={Boolean(aRechazar)}
        onOpenChange={(open) => {
          if (!open && !pending) cerrarRechazo();
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display text-xl text-ink">Rechazar negocio</DialogTitle>
            <DialogDescription className="text-sm text-muted">
              Indicá el motivo del rechazo para{' '}
              <span className="font-semibold text-ink">{aRechazar?.nombreComercial}</span>. El
              propietario lo verá en su panel.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-2">
            <label htmlFor="motivo-rechazo-negocio" className="text-xs font-medium text-muted">
              Motivo del rechazo
            </label>
            <textarea
              id="motivo-rechazo-negocio"
              rows={3}
              maxLength={500}
              value={motivo}
              onChange={(e) => {
                setMotivo(e.target.value);
                if (motivoError) setMotivoError(null);
              }}
              placeholder="Ej: La dirección no coincide con un comercio de Alberdi."
              disabled={pending}
              className="w-full resize-y rounded-input border border-hairline bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-50"
            />
            {motivoError && (
              <p role="alert" className="text-xs font-medium text-red-600">
                {motivoError}
              </p>
            )}
          </div>

          <DialogFooter className="gap-2 sm:gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={pending}
              onClick={cerrarRechazo}
            >
              Cancelar
            </Button>
            <Button
              type="button"
              size="sm"
              disabled={pending}
              onClick={handleConfirmarRechazo}
              className="bg-red-600 text-white hover:bg-red-700"
            >
              {pending ? 'Rechazando...' : 'Confirmar rechazo'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
