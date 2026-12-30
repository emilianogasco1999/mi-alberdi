import type { ApiSuccessResponse, FarmaciasTurnoRespuestaDto } from '@mi-alberdi/shared';
import type {
  IFarmaciasTurnoRepository,
  ObtenerFarmaciasTurnoParams,
} from '../../domain/repositories/farmacias-turno.repository.interface';

/**
 * Consulta pública same-origin (`/api/farmacias-turno`), redirigida por `next.config.ts` hacia Express.
 */
export class FarmaciasTurnoRepositoryImpl implements IFarmaciasTurnoRepository {
  async obtenerPorFecha({
    fecha,
    signal,
  }: ObtenerFarmaciasTurnoParams = {}): Promise<FarmaciasTurnoRespuestaDto> {
    const params = new URLSearchParams();
    if (fecha) {
      params.set('fecha', fecha);
    }

    const query = params.toString();
    const url = query ? `/api/farmacias-turno?${query}` : '/api/farmacias-turno';
    const response = await fetch(url, { signal });

    if (!response.ok) {
      throw new Error(`No se pudieron obtener las farmacias de turno (HTTP ${response.status})`);
    }

    const body = (await response.json()) as ApiSuccessResponse<FarmaciasTurnoRespuestaDto>;
    return body.data;
  }
}
