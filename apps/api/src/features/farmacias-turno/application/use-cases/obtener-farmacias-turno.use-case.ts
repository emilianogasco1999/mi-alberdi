import type { FarmaciasTurnoRespuestaDto } from '@mi-alberdi/shared';
import { createError } from '@core/domain/errors/appErrors.js';
import { farmaciasTurnoMessages } from '../../domain/constants/farmacias-turno.messages.js';
import type { RegistroTurnoEntity } from '../../domain/entities/farmacia-turno.entity.js';
import type { IFarmaciasTurnoRepository } from '../../domain/repositories/IFarmaciasTurnoRepository.js';
import type { ICofatucScraperService } from '../../domain/services/ICofatucScraperService.js';
import {
  normalizarTelefonoHref,
  obtenerFechaTurnoTucuman,
  sumarDiasFechaIso,
} from '../../domain/utils/fecha-tucuman.util.js';

export const VIGENCIA_COPIA_MS = 6 * 60 * 60 * 1000;
/** Pasado este plazo (o si está vacía), la copia no se muestra sin volver a consultar. */
export const ANTIGUEDAD_MAXIMA_COPIA_MS = 24 * 60 * 60 * 1000;
export const ESPERA_ENTRE_INTENTOS_MS = 5 * 60 * 1000;
const DIAS_HACIA_ATRAS = 1;
const DIAS_HACIA_ADELANTE = 14;

export interface ObtenerFarmaciasTurnoOptions {
  now?: () => Date;
  logger?: {
    warn: (message: string, meta?: Record<string, unknown>) => void;
  };
}

function errorDe({ message, statusCode, code }: { message: string; statusCode: number; code: string }) {
  return createError(message, statusCode, code);
}

function mapearRespuesta(registro: RegistroTurnoEntity): FarmaciasTurnoRespuestaDto {
  return {
    fecha: registro.fecha,
    tituloFecha: registro.tituloFecha,
    avisoHorario: registro.avisoHorario,
    actualizadoEn: registro.actualizadoEn?.toISOString() ?? null,
    farmacias: registro.farmacias.map((farmacia) => ({
      ...farmacia,
      telefonoHref: normalizarTelefonoHref(farmacia.telefono),
    })),
  };
}

export class ObtenerFarmaciasTurnoUseCase {
  private readonly now: () => Date;
  private readonly logger: NonNullable<ObtenerFarmaciasTurnoOptions['logger']>;
  private readonly enCurso = new Map<string, Promise<RegistroTurnoEntity>>();

  constructor(
    private readonly repository: IFarmaciasTurnoRepository,
    private readonly scraper: ICofatucScraperService,
    options: ObtenerFarmaciasTurnoOptions = {},
  ) {
    this.now = options.now ?? (() => new Date());
    this.logger = options.logger ?? {
      warn: (message, meta) => {
        console.warn(`[farmacias-turno] ${message}`, meta ?? '');
      },
    };
  }

  async execute(fecha?: string): Promise<FarmaciasTurnoRespuestaDto> {
    const ahora = this.now();
    const hoy = obtenerFechaTurnoTucuman(ahora);
    const objetivo = fecha ?? hoy;

    if (
      objetivo < sumarDiasFechaIso(hoy, -DIAS_HACIA_ATRAS) ||
      objetivo > sumarDiasFechaIso(hoy, DIAS_HACIA_ADELANTE)
    ) {
      throw errorDe(farmaciasTurnoMessages.fechaFueraDeRango);
    }

    const guardado = await this.repository.buscarPorFecha(objetivo);
    const puedeIntentar =
      !guardado ||
      ahora.getTime() - guardado.ultimoIntentoEn.getTime() >= ESPERA_ENTRE_INTENTOS_MS;

    if (guardado?.actualizadoEn) {
      const antiguedad = ahora.getTime() - guardado.actualizadoEn.getTime();
      const vacia = guardado.farmacias.length === 0;
      // Una lista vacía se revisa pronto: COFATUC puede no haber publicado todavía.
      const vencida = antiguedad >= (vacia ? ESPERA_ENTRE_INTENTOS_MS : VIGENCIA_COPIA_MS);
      const hayQueConsultar = vencida && (puedeIntentar || this.enCurso.has(objetivo));

      if (!hayQueConsultar) {
        return mapearRespuesta(guardado);
      }

      if (vacia || antiguedad >= ANTIGUEDAD_MAXIMA_COPIA_MS) {
        // Si la consulta falla, `refrescar` devuelve la copia anterior.
        return mapearRespuesta(await this.refrescar(objetivo, guardado, ahora));
      }

      // Se responde con la copia; el refresco no bloquea la visita.
      void this.refrescar(objetivo, guardado, ahora).catch((error: unknown) => {
        this.avisar('Falló el refresco en segundo plano', objetivo, error);
      });
      return mapearRespuesta(guardado);
    }

    const registro =
      puedeIntentar || this.enCurso.has(objetivo)
        ? await this.refrescar(objetivo, guardado, ahora)
        : guardado;

    if (!registro?.actualizadoEn) {
      throw errorDe(farmaciasTurnoMessages.fuenteNoDisponible);
    }

    return mapearRespuesta(registro);
  }

  private refrescar(
    fecha: string,
    previo: RegistroTurnoEntity | null,
    ahora: Date,
  ): Promise<RegistroTurnoEntity> {
    const pendiente = this.enCurso.get(fecha);
    if (pendiente) {
      return pendiente;
    }

    const consulta = this.consultarYGuardar(fecha, previo, ahora).finally(() => {
      this.enCurso.delete(fecha);
    });
    this.enCurso.set(fecha, consulta);
    return consulta;
  }

  private async consultarYGuardar(
    fecha: string,
    previo: RegistroTurnoEntity | null,
    ahora: Date,
  ): Promise<RegistroTurnoEntity> {
    let registro: RegistroTurnoEntity = previo
      ? { ...previo, ultimoIntentoEn: ahora }
      : {
          fecha,
          tituloFecha: null,
          avisoHorario: null,
          farmacias: [],
          actualizadoEn: null,
          ultimoIntentoEn: ahora,
        };

    try {
      const resultado = await this.scraper.obtenerTurnosPorFecha(fecha);
      // Una lista vacía nunca reemplaza una copia con farmacias.
      if (resultado.farmacias.length > 0 || !previo?.farmacias.length) {
        registro = { ...resultado, fecha, actualizadoEn: ahora, ultimoIntentoEn: ahora };
      } else {
        this.logger.warn('COFATUC devolvió una lista vacía; se conserva la copia', { fecha });
      }
    } catch (error) {
      this.avisar('Falló la consulta a COFATUC', fecha, error);
    }

    await this.repository.guardar(registro);
    return registro;
  }

  private avisar(message: string, fecha: string, error: unknown): void {
    this.logger.warn(message, {
      fecha,
      error: error instanceof Error ? error.message : String(error),
    });
  }
}
