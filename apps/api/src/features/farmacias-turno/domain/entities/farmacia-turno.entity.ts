export interface FarmaciaTurnoScraped {
  nombre: string;
  domicilio: string | null;
  telefono: string | null;
}

export interface ResultadoScrapingFarmaciasTurno {
  fecha: string;
  tituloFecha: string | null;
  avisoHorario: string | null;
  farmacias: FarmaciaTurnoScraped[];
}

/** Última copia guardada de una fecha de turno. */
export interface RegistroTurnoEntity extends ResultadoScrapingFarmaciasTurno {
  /** `null` mientras COFATUC nunca haya respondido para esta fecha. */
  actualizadoEn: Date | null;
  ultimoIntentoEn: Date;
}
