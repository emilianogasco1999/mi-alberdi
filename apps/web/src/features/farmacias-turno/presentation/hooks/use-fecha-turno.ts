'use client';

import { useSyncExternalStore } from 'react';
import { obtenerFechaTurnoTucuman } from '../../domain/utils/fechas-turno.util';

const INTERVALO_REVISION_MS = 60 * 1000;

function suscribir(notificar: () => void) {
  const intervalo = setInterval(notificar, INTERVALO_REVISION_MS);
  document.addEventListener('visibilitychange', notificar);

  return () => {
    clearInterval(intervalo);
    document.removeEventListener('visibilitychange', notificar);
  };
}

/**
 * Turno vigente, actualizado mientras la pestaña sigue abierta.
 * Es `null` en el servidor para no fijar en el HTML la fecha del build.
 */
export function useFechaTurnoActual(): string | null {
  return useSyncExternalStore(
    suscribir,
    () => obtenerFechaTurnoTucuman(),
    () => null,
  );
}
