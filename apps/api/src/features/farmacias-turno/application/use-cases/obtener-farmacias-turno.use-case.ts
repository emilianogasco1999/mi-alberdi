import type { FarmaciasTurnoRespuestaDto } from '@mi-alberdi/shared';
import type { FarmaciaTurnoEntity } from '../../domain/entities/farmacia-turno.entity.js';
import type { IFarmaciasTurnoRepository } from '../../domain/repositories/IFarmaciasTurnoRepository.js';
import type { ICofatucScraperService } from '../../domain/services/ICofatucScraperService.js';
import {
  normalizarTelefonoHref,
  obtenerFechaActualTucuman,
} from '../../domain/utils/fecha-tucuman.util.js';

export const DEFAULT_COOLDOWN_MS = 6 * 60 * 60 * 1000; // 6 horas

export interface ObtenerFarmaciasTurnoOptions {
  cooldownMs?: number;
  now?: () => Date;
  logger?: {
    warn: (message: string, meta?: Record<string, unknown>) => void;
  };
}

function mapearRespuesta(
  fechaIso: string,
  items: FarmaciaTurnoEntity[],
): FarmaciasTurnoRespuestaDto {
  const ultimoSincronizado = items.reduce<Date | null>((max, item) => {
    if (!max || item.sincronizadoEn > max) {
      return item.sincronizadoEn;
    }
    return max;
  }, null);

  const conTitulo = items.find((item) => Boolean(item.tituloFecha));
  const conAviso = items.find((item) => Boolean(item.avisoHorario));

  return {
    fecha: fechaIso,
    tituloFecha: conTitulo?.tituloFecha ?? null,
    avisoHorario: conAviso?.avisoHorario ?? null,
    actualizadoEn: ultimoSincronizado ? ultimoSincronizado.toISOString() : null,
    farmacias: items.map((item) => ({
      id: item.id,
      nombre: item.nombre,
      domicilio: item.domicilio,
      telefono: item.telefono,
      telefonoHref: normalizarTelefonoHref(item.telefono),
      fuente: item.fuente,
    })),
  };
}

export class ObtenerFarmaciasTurnoUseCase {
  private readonly cooldownMs: number;
  private readonly now: () => Date;
  private readonly logger: { warn: (message: string, meta?: Record<string, unknown>) => void };

  constructor(
    private readonly repository: IFarmaciasTurnoRepository,
    private readonly scraper: ICofatucScraperService,
    options: ObtenerFarmaciasTurnoOptions = {},
  ) {
    this.cooldownMs = options.cooldownMs ?? DEFAULT_COOLDOWN_MS;
    this.now = options.now ?? (() => new Date());
    this.logger = options.logger ?? {
      warn: (message, meta) => {
        console.warn(`[farmacias-turno] ${message}`, meta ?? '');
      },
    };
  }

  async execute(fecha?: string): Promise<FarmaciasTurnoRespuestaDto> {
    const ahora = this.now();
    const fechaObjetivo = fecha ?? obtenerFechaActualTucuman(ahora);

    const existentes = await this.repository.listarPorFecha(fechaObjetivo);

    const ultimoSincronizado = existentes.reduce<Date | null>((max, item) => {
      if (!max || item.sincronizadoEn > max) {
        return item.sincronizadoEn;
      }
      return max;
    }, null);

    const cacheVencido =
      !ultimoSincronizado || ahora.getTime() - ultimoSincronizado.getTime() >= this.cooldownMs;

    if (existentes.length > 0 && !cacheVencido) {
      return mapearRespuesta(fechaObjetivo, existentes);
    }

    try {
      const resultadoScraping = await this.scraper.obtenerTurnosPorFecha(fechaObjetivo);

      if (resultadoScraping.farmacias.length > 0) {
        await this.repository.guardarDesdeCofatuc(fechaObjetivo, resultadoScraping, ahora);
        const actualizados = await this.repository.listarPorFecha(fechaObjetivo);
        return mapearRespuesta(fechaObjetivo, actualizados);
      }

      this.logger.warn('COFATUC devolvió una lista vacía; se preservan los registros previos', {
        fecha: fechaObjetivo,
        previos: existentes.length,
      });
    } catch (error) {
      this.logger.warn('Falló la consulta a COFATUC; se devuelven los datos cacheados en DB', {
        fecha: fechaObjetivo,
        previos: existentes.length,
        error: error instanceof Error ? error.message : String(error),
      });
    }

    return mapearRespuesta(fechaObjetivo, existentes);
  }
}
