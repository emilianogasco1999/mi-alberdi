'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { ObtenerFarmaciasTurnoUseCase } from '../../application/use-cases/obtener-farmacias-turno.use-case';
import { FarmaciasTurnoRepositoryImpl } from '../../infrastructure/repositories/farmacias-turno.repository.impl';

const obtenerFarmaciasTurno = new ObtenerFarmaciasTurnoUseCase(new FarmaciasTurnoRepositoryImpl());

export function useFarmaciasTurno(fecha?: string) {
  return useQuery({
    queryKey: ['farmacias-turno', fecha ?? 'hoy'],
    queryFn: ({ signal }) => obtenerFarmaciasTurno.execute({ fecha, signal }),
    staleTime: 5 * 60 * 1000,
    placeholderData: keepPreviousData,
  });
}
