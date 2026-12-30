import type { FarmaciasTurnoRespuestaDto } from '@mi-alberdi/shared';

export interface ObtenerFarmaciasTurnoParams {
  fecha?: string;
  signal?: AbortSignal;
}

export interface IFarmaciasTurnoRepository {
  obtenerPorFecha(params?: ObtenerFarmaciasTurnoParams): Promise<FarmaciasTurnoRespuestaDto>;
}
