import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { describe, it } from 'node:test';
import type {
  FarmaciaTurnoEntity,
  ResultadoScrapingFarmaciasTurno,
} from '../domain/entities/farmacia-turno.entity.js';
import type { IFarmaciasTurnoRepository } from '../domain/repositories/IFarmaciasTurnoRepository.js';
import type { ICofatucScraperService } from '../domain/services/ICofatucScraperService.js';
import {
  normalizarTelefonoHref,
  obtenerFechaActualTucuman,
} from '../domain/utils/fecha-tucuman.util.js';
import { ObtenerFarmaciasTurnoUseCase } from '../application/use-cases/obtener-farmacias-turno.use-case.js';
import { SincronizarFarmaciasTurnoUseCase } from '../application/use-cases/sincronizar-farmacias-turno.use-case.js';

class InMemoryFarmaciasTurnoRepository implements IFarmaciasTurnoRepository {
  public readonly rows: FarmaciaTurnoEntity[] = [];

  async listarPorFecha(fechaIso: string): Promise<FarmaciaTurnoEntity[]> {
    return this.rows
      .filter((r) => r.fecha === fechaIso)
      .map((r) => ({ ...r }));
  }

  async guardarDesdeCofatuc(
    fechaIso: string,
    datos: ResultadoScrapingFarmaciasTurno,
    sincronizadoEn: Date = new Date(),
  ): Promise<number> {
    if (datos.farmacias.length === 0) {
      return 0;
    }

    const manuales = new Set(
      this.rows
        .filter((r) => r.fecha === fechaIso && r.fuente === 'manual')
        .map((r) => r.nombre.trim().toLowerCase()),
    );

    let count = 0;
    for (const f of datos.farmacias) {
      if (manuales.has(f.nombre.trim().toLowerCase())) {
        continue;
      }

      const existing = this.rows.find(
        (r) => r.fecha === fechaIso && r.nombre === f.nombre,
      );
      if (existing) {
        existing.domicilio = f.domicilio;
        existing.telefono = f.telefono;
        existing.tituloFecha = datos.tituloFecha;
        existing.avisoHorario = datos.avisoHorario;
        existing.fuente = 'cofatuc';
        existing.sincronizadoEn = sincronizadoEn;
      } else {
        this.rows.push({
          id: randomUUID(),
          fecha: fechaIso,
          nombre: f.nombre,
          domicilio: f.domicilio,
          telefono: f.telefono,
          tituloFecha: datos.tituloFecha,
          avisoHorario: datos.avisoHorario,
          fuente: 'cofatuc',
          sincronizadoEn,
        });
      }
      count += 1;
    }

    return count;
  }
}

const silentLogger = { warn: () => undefined };

describe('Utilidades de fecha y teléfono (farmacias-turno)', () => {
  it('calcula la fecha de hoy en America/Argentina/Tucuman (UTC-3)', () => {
    // 2026-12-24 01:30 UTC corresponde a 2026-12-23 22:30 en Tucumán
    const fechaUtcNoche = new Date('2026-12-24T01:30:00.000Z');
    assert.equal(obtenerFechaActualTucuman(fechaUtcNoche), '2026-12-23');
  });

  it('normaliza enlaces tel: correctamente', () => {
    assert.equal(normalizarTelefonoHref('03865 47-1234'), 'tel:03865471234');
    assert.equal(normalizarTelefonoHref('+54 9 3865 47-1234'), 'tel:+5493865471234');
    assert.equal(normalizarTelefonoHref('   '), null);
    assert.equal(normalizarTelefonoHref(null), null);
  });
});

describe('ObtenerFarmaciasTurnoUseCase', () => {
  it('cache hit: devuelve datos de DB sin llamar al scraper si no venció el cooldown', async () => {
    const repo = new InMemoryFarmaciasTurnoRepository();
    const ahora = new Date('2026-12-23T15:00:00.000Z');
    repo.rows.push({
      id: randomUUID(),
      fecha: '2026-12-23',
      nombre: 'Alberdi Central',
      domicilio: 'Av. Campero 245',
      telefono: '03865 47-1234',
      tituloFecha: 'Miércoles 23',
      avisoHorario: '08:00 a 08:00',
      fuente: 'cofatuc',
      sincronizadoEn: new Date('2026-12-23T14:00:00.000Z'),
    });

    let scraperCalls = 0;
    const scraper: ICofatucScraperService = {
      async obtenerTurnosPorFecha() {
        scraperCalls += 1;
        return { fecha: '2026-12-23', tituloFecha: null, avisoHorario: null, farmacias: [] };
      },
    };

    const useCase = new ObtenerFarmaciasTurnoUseCase(repo, scraper, {
      cooldownMs: 6 * 60 * 60 * 1000,
      now: () => ahora,
      logger: silentLogger,
    });

    const respuesta = await useCase.execute('2026-12-23');
    assert.equal(scraperCalls, 0);
    assert.equal(respuesta.farmacias.length, 1);
    assert.equal(respuesta.farmacias[0].telefonoHref, 'tel:03865471234');
  });

  it('cache miss: consulta scraper, persiste en DB y devuelve el resultado', async () => {
    const repo = new InMemoryFarmaciasTurnoRepository();
    const ahora = new Date('2026-12-23T15:00:00.000Z');

    const scraper: ICofatucScraperService = {
      async obtenerTurnosPorFecha(fechaIso) {
        return {
          fecha: fechaIso,
          tituloFecha: 'Miércoles 23 de Diciembre',
          avisoHorario: '08:00 hs a 08:00 hs',
          farmacias: [
            {
              nombre: 'San Martín',
              domicilio: 'Belgrano 120',
              telefono: '03865 47-5555',
            },
          ],
        };
      },
    };

    const useCase = new ObtenerFarmaciasTurnoUseCase(repo, scraper, {
      now: () => ahora,
      logger: silentLogger,
    });

    const respuesta = await useCase.execute('2026-12-23');
    assert.equal(respuesta.fecha, '2026-12-23');
    assert.equal(respuesta.farmacias.length, 1);
    assert.equal(respuesta.farmacias[0].nombre, 'San Martín');
    assert.equal(respuesta.farmacias[0].telefonoHref, 'tel:03865475555');
    assert.equal(repo.rows.length, 1);
  });

  it('fallback ante error o respuesta vacía de COFATUC: preserva datos previos en DB', async () => {
    const repo = new InMemoryFarmaciasTurnoRepository();
    const ahora = new Date('2026-12-24T15:00:00.000Z');
    repo.rows.push({
      id: randomUUID(),
      fecha: '2026-12-23',
      nombre: 'Alberdi Central',
      domicilio: 'Av. Campero 245',
      telefono: '03865 47-1234',
      tituloFecha: 'Miércoles 23',
      avisoHorario: '08:00 a 08:00',
      fuente: 'cofatuc',
      sincronizadoEn: new Date('2026-12-23T01:00:00.000Z'), // vencido
    });

    const scraperConError: ICofatucScraperService = {
      async obtenerTurnosPorFecha() {
        throw new Error('Timeout de COFATUC');
      },
    };

    const useCaseError = new ObtenerFarmaciasTurnoUseCase(repo, scraperConError, {
      now: () => ahora,
      logger: silentLogger,
    });
    const resError = await useCaseError.execute('2026-12-23');
    assert.equal(resError.farmacias.length, 1);
    assert.equal(resError.farmacias[0].nombre, 'Alberdi Central');

    const scraperVacio: ICofatucScraperService = {
      async obtenerTurnosPorFecha(fechaIso) {
        return { fecha: fechaIso, tituloFecha: null, avisoHorario: null, farmacias: [] };
      },
    };
    const useCaseVacio = new ObtenerFarmaciasTurnoUseCase(repo, scraperVacio, {
      now: () => ahora,
      logger: silentLogger,
    });
    const resVacio = await useCaseVacio.execute('2026-12-23');
    assert.equal(resVacio.farmacias.length, 1);
    assert.equal(resVacio.farmacias[0].nombre, 'Alberdi Central');
  });

  it('respeta registros cargados con fuente = manual y no los sobrescribe al resincronizar', async () => {
    const repo = new InMemoryFarmaciasTurnoRepository();
    const ahora = new Date('2026-12-24T15:00:00.000Z');
    repo.rows.push({
      id: randomUUID(),
      fecha: '2026-12-23',
      nombre: 'Alberdi Central',
      domicilio: 'Domicilio Corregido Manualmente 100',
      telefono: '03865 47-0000',
      tituloFecha: 'Manual',
      avisoHorario: 'Corregido por admin',
      fuente: 'manual',
      sincronizadoEn: new Date('2026-12-23T01:00:00.000Z'), // vencido
    });

    const scraper: ICofatucScraperService = {
      async obtenerTurnosPorFecha(fechaIso) {
        return {
          fecha: fechaIso,
          tituloFecha: 'COFATUC',
          avisoHorario: 'COFATUC aviso',
          farmacias: [
            {
              nombre: 'Alberdi Central',
              domicilio: 'Av. Vieja 999',
              telefono: '03865 99-9999',
            },
            {
              nombre: 'Farmacia Nueva',
              domicilio: 'Mitre 40',
              telefono: '03865 47-2222',
            },
          ],
        };
      },
    };

    const useCase = new ObtenerFarmaciasTurnoUseCase(repo, scraper, {
      now: () => ahora,
      logger: silentLogger,
    });

    const res = await useCase.execute('2026-12-23');
    const manual = res.farmacias.find((f) => f.nombre === 'Alberdi Central');
    const nueva = res.farmacias.find((f) => f.nombre === 'Farmacia Nueva');

    assert.equal(manual?.fuente, 'manual');
    assert.equal(manual?.domicilio, 'Domicilio Corregido Manualmente 100');
    assert.equal(manual?.telefono, '03865 47-0000');
    assert.equal(nueva?.fuente, 'cofatuc');
    assert.equal(nueva?.domicilio, 'Mitre 40');
  });
});

describe('SincronizarFarmaciasTurnoUseCase', () => {
  it('sincroniza hoy + próximos 6 días tolerando días vacíos y errores', async () => {
    const repo = new InMemoryFarmaciasTurnoRepository();
    const ahora = new Date('2026-12-24T01:30:00.000Z'); // 2026-12-23 en Tucumán
    const fechasConsultadas: string[] = [];

    const scraper: ICofatucScraperService = {
      async obtenerTurnosPorFecha(fechaIso) {
        fechasConsultadas.push(fechaIso);
        if (fechaIso === '2026-12-25') {
          return { fecha: fechaIso, tituloFecha: null, avisoHorario: null, farmacias: [] };
        }
        if (fechaIso === '2026-12-26') {
          throw new Error('503 Service Unavailable');
        }
        return {
          fecha: fechaIso,
          tituloFecha: `Turnos ${fechaIso}`,
          avisoHorario: '08:00 a 08:00',
          farmacias: [{ nombre: 'Alberdi Central', domicilio: 'Campero 245', telefono: null }],
        };
      },
    };

    const useCase = new SincronizarFarmaciasTurnoUseCase(repo, scraper, {
      now: () => ahora,
    });

    const resultado = await useCase.execute();

    assert.equal(fechasConsultadas.length, 7);
    assert.equal(fechasConsultadas[0], '2026-12-23');
    assert.equal(fechasConsultadas[6], '2026-12-29');
    assert.equal(resultado.diasSolicitados, 7);
    assert.equal(resultado.diasSincronizados, 5);
    assert.equal(resultado.diasOmitidos, 1);
    assert.equal(resultado.diasConError, 1);
    assert.equal(resultado.farmaciasGuardadas, 5);
  });
});
