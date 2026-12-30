import type { FarmaciasTurnoRespuestaDto } from '@mi-alberdi/shared';
import type {
  IFarmaciasTurnoRepository,
  ObtenerFarmaciasTurnoParams,
} from '../../domain/repositories/farmacias-turno.repository.interface';

export class ObtenerFarmaciasTurnoUseCase {
  constructor(private readonly repository: IFarmaciasTurnoRepository) {}

  execute(params: ObtenerFarmaciasTurnoParams = {}): Promise<FarmaciasTurnoRespuestaDto> {
    return this.repository.obtenerPorFecha(params);
  }
}
