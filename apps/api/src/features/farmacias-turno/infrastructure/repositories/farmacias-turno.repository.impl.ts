import { prisma } from '@core/infrastructure/database/prisma.service.js';
import type {
  FarmaciaTurnoScraped,
  RegistroTurnoEntity,
} from '../../domain/entities/farmacia-turno.entity.js';
import type { IFarmaciasTurnoRepository } from '../../domain/repositories/IFarmaciasTurnoRepository.js';
import { formatearFechaDb, parsearFechaDb } from '../../domain/utils/fecha-tucuman.util.js';

export class FarmaciasTurnoRepositoryImpl implements IFarmaciasTurnoRepository {
  async buscarPorFecha(fechaIso: string): Promise<RegistroTurnoEntity | null> {
    const row = await prisma.farmaciaTurno.findUnique({
      where: { fecha: parsearFechaDb(fechaIso) },
    });

    if (!row) {
      return null;
    }

    return {
      ...row,
      fecha: formatearFechaDb(row.fecha),
      // La columna JSON solo la escribe `guardar`.
      farmacias: row.farmacias as unknown as FarmaciaTurnoScraped[],
    };
  }

  async guardar({ fecha, farmacias, ...resto }: RegistroTurnoEntity): Promise<void> {
    const datos = { ...resto, farmacias: farmacias.map((farmacia) => ({ ...farmacia })) };
    const fechaDb = parsearFechaDb(fecha);

    await prisma.farmaciaTurno.upsert({
      where: { fecha: fechaDb },
      update: datos,
      create: { fecha: fechaDb, ...datos },
    });
  }
}
