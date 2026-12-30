'use client';

import { useQuery } from '@tanstack/react-query';
import { ObtenerFarmaciasTurnoUseCase } from '../../application/use-cases/obtener-farmacias-turno.use-case';
import { FarmaciasTurnoRepositoryImpl } from '../../infrastructure/repositories/farmacias-turno.repository.impl';
import { useFechaTurnoActual } from './use-fecha-turno';

const obtenerFarmaciasTurno = new ObtenerFarmaciasTurnoUseCase(new FarmaciasTurnoRepositoryImpl());

export function useFarmaciasTurno(fecha?: string) {
  const turnoActual = useFechaTurnoActual();

  return useQuery({
    // Sin fecha explícita, la clave cambia junto con el turno.
    queryKey: ['farmacias-turno', fecha ?? `vigente-${turnoActual}`],
    enabled: turnoActual !== null,
    queryFn: ({ signal }) => obtenerFarmaciasTurno.execute({ fecha, signal }),
    staleTime: 5 * 60 * 1000,
  });
}
