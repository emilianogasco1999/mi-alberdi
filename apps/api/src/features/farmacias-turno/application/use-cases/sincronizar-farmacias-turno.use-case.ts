import type {
  SincronizarFarmaciasTurnoBody,
  SincronizarFarmaciasTurnoDiaDto,
  SincronizarFarmaciasTurnoResultadoDto,
} from '@mi-alberdi/shared';
import type { IFarmaciasTurnoRepository } from '../../domain/repositories/IFarmaciasTurnoRepository.js';
import type { ICofatucScraperService } from '../../domain/services/ICofatucScraperService.js';
import {
  obtenerFechaActualTucuman,
  sumarDiasFechaIso,
} from '../../domain/utils/fecha-tucuman.util.js';

export const DEFAULT_DIAS_SINCRONIZACION = 7; // hoy + próximos 6 días

export interface SincronizarFarmaciasTurnoOptions {
  now?: () => Date;
}

export class SincronizarFarmaciasTurnoUseCase {
  private readonly now: () => Date;

  constructor(
    private readonly repository: IFarmaciasTurnoRepository,
    private readonly scraper: ICofatucScraperService,
    options: SincronizarFarmaciasTurnoOptions = {},
  ) {
    this.now = options.now ?? (() => new Date());
  }

  async execute(
    input: SincronizarFarmaciasTurnoBody = {},
  ): Promise<SincronizarFarmaciasTurnoResultadoDto> {
    const ahora = this.now();
    const fechaInicio = input.fechaInicio ?? obtenerFechaActualTucuman(ahora);
    const totalDias = input.dias ?? DEFAULT_DIAS_SINCRONIZACION;

    const detalles: SincronizarFarmaciasTurnoDiaDto[] = [];
    let diasSincronizados = 0;
    let diasOmitidos = 0;
    let diasConError = 0;
    let farmaciasGuardadas = 0;

    for (let offset = 0; offset < totalDias; offset += 1) {
      const fecha = sumarDiasFechaIso(fechaInicio, offset);

      try {
        const resultado = await this.scraper.obtenerTurnosPorFecha(fecha);

        if (resultado.farmacias.length === 0) {
          diasOmitidos += 1;
          detalles.push({
            fecha,
            estado: 'vacio',
            cantidad: 0,
            error: null,
          });
          continue;
        }

        const guardadas = await this.repository.guardarDesdeCofatuc(fecha, resultado, ahora);
        diasSincronizados += 1;
        farmaciasGuardadas += guardadas;
        detalles.push({
          fecha,
          estado: 'sincronizado',
          cantidad: guardadas,
          error: null,
        });
      } catch (error) {
        diasConError += 1;
        detalles.push({
          fecha,
          estado: 'error',
          cantidad: 0,
          error: error instanceof Error ? error.message : String(error),
        });
      }
    }

    return {
      diasSolicitados: totalDias,
      diasSincronizados,
      diasOmitidos,
      diasConError,
      farmaciasGuardadas,
      detalles,
    };
  }
}
