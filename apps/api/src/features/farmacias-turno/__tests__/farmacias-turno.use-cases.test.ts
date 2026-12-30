import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type {
  RegistroTurnoEntity,
  ResultadoScrapingFarmaciasTurno,
} from '../domain/entities/farmacia-turno.entity.js';
import type { IFarmaciasTurnoRepository } from '../domain/repositories/IFarmaciasTurnoRepository.js';
import {
  normalizarTelefonoHref,
  obtenerFechaTurnoTucuman,
} from '../domain/utils/fecha-tucuman.util.js';
import { ObtenerFarmaciasTurnoUseCase } from '../application/use-cases/obtener-farmacias-turno.use-case.js';

const HORA = 60 * 60 * 1000;
const AHORA = new Date('2026-12-23T15:00:00.000Z'); // 12:00 en Tucumán
const HOY = '2026-12-23';

class InMemoryRepository implements IFarmaciasTurnoRepository {
  readonly rows = new Map<string, RegistroTurnoEntity>();

  async buscarPorFecha(fecha: string): Promise<RegistroTurnoEntity | null> {
    return this.rows.get(fecha) ?? null;
  }

  async guardar(registro: RegistroTurnoEntity): Promise<void> {
    this.rows.set(registro.fecha, registro);
  }
}

function resultado(...nombres: string[]): ResultadoScrapingFarmaciasTurno {
  return {
    fecha: HOY,
    tituloFecha: 'Miércoles 23',
    avisoHorario: '08:00 a 08:00',
    farmacias: nombres.map((nombre) => ({
      nombre,
      domicilio: 'Campero 245',
      telefono: '03865 47-1234',
    })),
  };
}

function copia(antiguedadMs: number, ...nombres: string[]): RegistroTurnoEntity {
  const actualizadoEn = new Date(AHORA.getTime() - antiguedadMs);
  return { ...resultado(...nombres), actualizadoEn, ultimoIntentoEn: actualizadoEn };
}

function crear(consultar: () => Promise<ResultadoScrapingFarmaciasTurno>) {
  const repo = new InMemoryRepository();
  const estado = { llamadas: 0, ahora: AHORA };
  const useCase = new ObtenerFarmaciasTurnoUseCase(
    repo,
    {
      obtenerTurnosPorFecha: () => {
        estado.llamadas += 1;
        return consultar();
      },
    },
    { now: () => estado.ahora, logger: { warn: () => undefined } },
  );
  return { repo, estado, useCase };
}

const fallar = async (): Promise<never> => {
  throw new Error('Timeout de COFATUC');
};
const esperarRefresco = () => new Promise((resolve) => setImmediate(resolve));
const nombres = (r: { farmacias: { nombre: string }[] }) => r.farmacias.map((f) => f.nombre);

describe('Utilidades de fecha y teléfono (farmacias-turno)', () => {
  it('el turno cambia a las 08:00 de Tucumán, no a medianoche', () => {
    assert.equal(obtenerFechaTurnoTucuman(new Date('2026-12-24T10:59:00.000Z')), '2026-12-23');
    assert.equal(obtenerFechaTurnoTucuman(new Date('2026-12-24T11:00:00.000Z')), '2026-12-24');
  });

  it('normaliza enlaces tel: correctamente', () => {
    assert.equal(normalizarTelefonoHref('03865 47-1234'), 'tel:03865471234');
    assert.equal(normalizarTelefonoHref('+54 9 3865 47-1234'), 'tel:+5493865471234');
    assert.equal(normalizarTelefonoHref('   '), null);
    assert.equal(normalizarTelefonoHref(null), null);
  });
});

describe('ObtenerFarmaciasTurnoUseCase', () => {
  it('sin copia: consulta COFATUC, guarda y devuelve el resultado', async () => {
    const { repo, useCase } = crear(async () => resultado('San Martín'));

    const respuesta = await useCase.execute();

    assert.equal(respuesta.fecha, HOY);
    assert.deepEqual(nombres(respuesta), ['San Martín']);
    assert.equal(respuesta.farmacias[0].telefonoHref, 'tel:03865471234');
    assert.equal(respuesta.actualizadoEn, AHORA.toISOString());
    assert.equal(repo.rows.get(HOY)?.farmacias.length, 1);
  });

  it('copia vigente: no consulta COFATUC', async () => {
    const { repo, estado, useCase } = crear(async () => resultado('Nueva'));
    repo.rows.set(HOY, copia(HORA, 'Central'));

    assert.deepEqual(nombres(await useCase.execute(HOY)), ['Central']);
    assert.equal(estado.llamadas, 0);
  });

  it('copia vencida: responde sin esperar y refresca en segundo plano', async () => {
    let liberar: (r: ResultadoScrapingFarmaciasTurno) => void = () => undefined;
    const { repo, estado, useCase } = crear(() => new Promise((resolve) => (liberar = resolve)));
    repo.rows.set(HOY, copia(7 * HORA, 'Central'));

    assert.deepEqual(nombres(await useCase.execute(HOY)), ['Central']);
    assert.equal(estado.llamadas, 1);

    liberar(resultado('Nueva'));
    await esperarRefresco();
    assert.deepEqual(nombres(await useCase.execute(HOY)), ['Nueva']);
  });

  it('copia de más de 24 horas: espera la consulta y devuelve la nueva', async () => {
    const { repo, useCase } = crear(async () => resultado('Nueva'));
    repo.rows.set(HOY, copia(25 * HORA, 'Vieja'));

    assert.deepEqual(nombres(await useCase.execute(HOY)), ['Nueva']);
  });

  it('copia de más de 24 horas y COFATUC caído: devuelve la copia', async () => {
    const { repo, useCase } = crear(fallar);
    repo.rows.set(HOY, copia(25 * HORA, 'Vieja'));

    assert.deepEqual(nombres(await useCase.execute(HOY)), ['Vieja']);
  });

  it('copia vacía vencida: espera la consulta antes de decir que no hay turnos', async () => {
    const { repo, useCase } = crear(async () => resultado('Publicada'));
    repo.rows.set(HOY, copia(HORA));

    assert.deepEqual(nombres(await useCase.execute(HOY)), ['Publicada']);
  });

  it('falla o lista vacía: conserva la copia y no reintenta antes de 5 minutos', async () => {
    for (const consultar of [fallar, async () => resultado()]) {
      const { repo, estado, useCase } = crear(consultar);
      repo.rows.set(HOY, copia(7 * HORA, 'Central'));

      await useCase.execute(HOY);
      await esperarRefresco();
      assert.deepEqual(nombres(await useCase.execute(HOY)), ['Central']);
      assert.equal(estado.llamadas, 1);

      estado.ahora = new Date(AHORA.getTime() + 5 * 60 * 1000);
      await useCase.execute(HOY);
      assert.equal(estado.llamadas, 2);
    }
  });

  it('sin copia y COFATUC caído: responde 503 y no reintenta en cada visita', async () => {
    const { estado, useCase } = crear(fallar);

    await assert.rejects(useCase.execute(HOY), { statusCode: 503 });
    await assert.rejects(useCase.execute(HOY), { statusCode: 503 });
    assert.equal(estado.llamadas, 1);
  });

  it('sin copia y sin turnos publicados: devuelve lista vacía, no error', async () => {
    const { estado, useCase } = crear(async () => resultado());

    assert.deepEqual(nombres(await useCase.execute(HOY)), []);
    assert.deepEqual(nombres(await useCase.execute(HOY)), []);
    assert.equal(estado.llamadas, 1);
  });

  it('visitas simultáneas comparten una sola consulta', async () => {
    const { estado, useCase } = crear(async () => resultado('Central'));

    await Promise.all([useCase.execute(HOY), useCase.execute(HOY)]);

    assert.equal(estado.llamadas, 1);
  });

  it('solo acepta fechas desde ayer hasta 14 días adelante', async () => {
    const { estado, useCase } = crear(async () => resultado('Central'));

    await useCase.execute('2026-12-22');
    await useCase.execute('2027-01-06');
    await assert.rejects(useCase.execute('2026-12-21'), { statusCode: 400 });
    await assert.rejects(useCase.execute('2027-01-07'), { statusCode: 400 });
    assert.equal(estado.llamadas, 2);
  });
});
