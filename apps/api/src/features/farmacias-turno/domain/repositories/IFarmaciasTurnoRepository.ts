import type {
  FarmaciaTurnoEntity,
  ResultadoScrapingFarmaciasTurno,
} from '../entities/farmacia-turno.entity.js';

export interface IFarmaciasTurnoRepository {
  listarPorFecha(fechaIso: string): Promise<FarmaciaTurnoEntity[]>;
  guardarDesdeCofatuc(
    fechaIso: string,
    datos: ResultadoScrapingFarmaciasTurno,
    sincronizadoEn?: Date,
  ): Promise<number>;
}
