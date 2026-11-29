'use client';

import { useEffect, useState } from 'react';
import type { HorarioNegocioDTO } from '@mi-alberdi/shared';
import { calcularAbiertoAhora, type EstadoApertura } from '../../domain/services/horarios';

interface AbiertoAhoraProps {
  horarios: HorarioNegocioDTO[];
  ubicacionId: string | null;
}

/**
 * Evaluated on the client (in Alberdi's timezone) so the cached, server-rendered page
 * never shows a stale "open now" state.
 */
export function AbiertoAhora({ horarios, ubicacionId }: AbiertoAhoraProps) {
  const [estado, setEstado] = useState<EstadoApertura | null>(null);

  useEffect(() => {
    const actualizar = () => setEstado(calcularAbiertoAhora(horarios, ubicacionId));
    actualizar();
    const intervalo = setInterval(actualizar, 60_000);
    return () => clearInterval(intervalo);
  }, [horarios, ubicacionId]);

  // Reserve the space to avoid a layout shift before the first evaluation.
  if (!estado) return <span className="inline-block h-5 w-44" aria-hidden="true" />;

  return estado.abierto ? (
    <span role="status" className="font-medium text-success">
      Abierto ahora{estado.cierraA ? ` (hasta ${estado.cierraA})` : ''}
    </span>
  ) : (
    <span role="status" className="font-medium text-muted">
      Cerrado ahora
    </span>
  );
}
