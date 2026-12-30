import type { FuenteTurnoFarmaciaDto } from '@mi-alberdi/shared';

export interface FarmaciaTurnoEntity {
  id: string;
  fecha: string;
  nombre: string;
  domicilio: string | null;
  telefono: string | null;
  tituloFecha: string | null;
  avisoHorario: string | null;
  fuente: FuenteTurnoFarmaciaDto;
  sincronizadoEn: Date;
}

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
