import type { ResultadoScrapingFarmaciasTurno } from '../entities/farmacia-turno.entity.js';

export interface ICofatucScraperService {
  obtenerTurnosPorFecha(fechaIso: string): Promise<ResultadoScrapingFarmaciasTurno>;
}
