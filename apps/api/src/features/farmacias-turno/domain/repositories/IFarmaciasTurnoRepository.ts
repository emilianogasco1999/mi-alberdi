import type { RegistroTurnoEntity } from '../entities/farmacia-turno.entity.js';

export interface IFarmaciasTurnoRepository {
  buscarPorFecha(fechaIso: string): Promise<RegistroTurnoEntity | null>;
  guardar(registro: RegistroTurnoEntity): Promise<void>;
}
