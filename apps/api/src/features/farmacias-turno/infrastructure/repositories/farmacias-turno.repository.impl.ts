import { prisma } from '@core/infrastructure/database/prisma.service.js';
import type {
  FarmaciaTurnoEntity,
  ResultadoScrapingFarmaciasTurno,
} from '../../domain/entities/farmacia-turno.entity.js';
import type { IFarmaciasTurnoRepository } from '../../domain/repositories/IFarmaciasTurnoRepository.js';
import { formatearFechaDb, parsearFechaDb } from '../../domain/utils/fecha-tucuman.util.js';

function normalizarNombreClave(nombre: string): string {
  return nombre
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase();
}

export class FarmaciasTurnoRepositoryImpl implements IFarmaciasTurnoRepository {
  async listarPorFecha(fechaIso: string): Promise<FarmaciaTurnoEntity[]> {
    const fechaDb = parsearFechaDb(fechaIso);

    const rows = await prisma.farmaciaTurno.findMany({
      where: { fecha: fechaDb },
      orderBy: [{ fuente: 'asc' }, { nombre: 'asc' }],
    });

    return rows.map((row) => ({
      id: row.id,
      fecha: formatearFechaDb(row.fecha),
      nombre: row.nombre,
      domicilio: row.domicilio,
      telefono: row.telefono,
      tituloFecha: row.tituloFecha,
      avisoHorario: row.avisoHorario,
      fuente: row.fuente,
      sincronizadoEn: row.sincronizadoEn,
    }));
  }

  async guardarDesdeCofatuc(
    fechaIso: string,
    datos: ResultadoScrapingFarmaciasTurno,
    sincronizadoEn: Date = new Date(),
  ): Promise<number> {
    if (datos.farmacias.length === 0) {
      return 0;
    }

    const fechaDb = parsearFechaDb(fechaIso);

    return prisma.$transaction(async (tx) => {
      const existentes = await tx.farmaciaTurno.findMany({
        where: { fecha: fechaDb },
        select: { id: true, nombre: true, fuente: true },
      });

      const nombresManuales = new Set(
        existentes
          .filter((item) => item.fuente === 'manual')
          .map((item) => normalizarNombreClave(item.nombre)),
      );

      const nombresCofatucVigentes = new Set<string>();
      let guardadas = 0;

      for (const farmacia of datos.farmacias) {
        const clave = normalizarNombreClave(farmacia.nombre);
        if (nombresManuales.has(clave)) {
          // Respetar correcciones manuales: nunca sobrescribir desde el scraper
          continue;
        }

        nombresCofatucVigentes.add(clave);

        await tx.farmaciaTurno.upsert({
          where: {
            fecha_nombre: {
              fecha: fechaDb,
              nombre: farmacia.nombre,
            },
          },
          update: {
            domicilio: farmacia.domicilio,
            telefono: farmacia.telefono,
            tituloFecha: datos.tituloFecha,
            avisoHorario: datos.avisoHorario,
            fuente: 'cofatuc',
            sincronizadoEn,
          },
          create: {
            fecha: fechaDb,
            nombre: farmacia.nombre,
            domicilio: farmacia.domicilio,
            telefono: farmacia.telefono,
            tituloFecha: datos.tituloFecha,
            avisoHorario: datos.avisoHorario,
            fuente: 'cofatuc',
            sincronizadoEn,
          },
        });

        guardadas += 1;
      }

      // Eliminar solo filas viejas de COFATUC que ya no aparecen en el nuevo listado no vacío
      const idsObsoletosCofatuc = existentes
        .filter(
          (item) =>
            item.fuente === 'cofatuc' &&
            !nombresCofatucVigentes.has(normalizarNombreClave(item.nombre)),
        )
        .map((item) => item.id);

      if (idsObsoletosCofatuc.length > 0) {
        await tx.farmaciaTurno.deleteMany({
          where: {
            id: { in: idsObsoletosCofatuc },
            fuente: 'cofatuc',
          },
        });
      }

      return guardadas;
    });
  }
}
