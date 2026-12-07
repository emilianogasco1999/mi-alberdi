import assert from 'node:assert/strict';
import { beforeEach, describe, it } from 'node:test';
import {
  resolverRevisionNegocioSchema,
  type ListadoPaginadoDTO,
  type NegocioEnRevisionDTO,
  type NegocioRevisadoDTO,
  type QueryListadosModeracionInput,
} from '@mi-alberdi/shared';
import type {
  INotificadorNegocio,
  NegocioNotificacionPayload,
  NegocioRechazadoPayload,
} from '@core/domain/ports/notificador-negocio.port.js';
import type {
  IModeracionRepository,
  NegocioRevisionMetadata,
} from '../../../domain/repositories/IModeracionRepository.js';
import { GetNegociosEnRevisionUseCase } from '../get-negocios-en-revision.use-case.js';
import { ResolverRevisionNegocioUseCase } from '../resolver-revision-negocio.use-case.js';

const REVISOR = 'revisor-1';
const NEGOCIO_ID = '22222222-2222-4222-8222-222222222222';

class RecordingNotificador implements INotificadorNegocio {
  public eventos: Array<{ tipo: string; payload: unknown }> = [];
  public fallar = false;
  private registrar(tipo: string, payload: unknown): Promise<void> {
    if (this.fallar) return Promise.reject(new Error('smtp caído'));
    this.eventos.push({ tipo, payload });
    return Promise.resolve();
  }
  negocioCreado(p: NegocioNotificacionPayload) { return this.registrar('creado', p); }
  negocioAprobado(p: NegocioNotificacionPayload) { return this.registrar('aprobado', p); }
  negocioRechazado(p: NegocioRechazadoPayload) { return this.registrar('rechazado', p); }
}

type Fila = NegocioRevisionMetadata & { creadoEn: string; motivoRechazo: string | null };

class RevisionRepo {
  public filas: Fila[] = [];
  public ultimaQuery?: QueryListadosModeracionInput;

  async findNegocioParaRevision(id: string) {
    return this.filas.find((f) => f.id === id) ?? null;
  }

  async resolverRevisionNegocio(
    id: string,
    data: { estado: 'activo' | 'rechazado'; motivoRechazo: string | null },
    revisadoPorId: string,
  ): Promise<NegocioRevisadoDTO | null> {
    const fila = this.filas.find((f) => f.id === id && f.estado === 'pendiente');
    if (!fila) return null;
    fila.estado = data.estado;
    fila.motivoRechazo = data.motivoRechazo;
    return {
      id,
      estado: data.estado,
      motivoRechazo: data.motivoRechazo,
      revisadoPorId,
      revisadoEn: new Date().toISOString(),
    };
  }

  async getNegociosEnRevision(
    query: QueryListadosModeracionInput & { estado: 'pendiente' | 'rechazado' },
  ): Promise<ListadoPaginadoDTO<NegocioEnRevisionDTO>> {
    this.ultimaQuery = query;
    const items = this.filas
      .filter((f) => f.estado === query.estado)
      .sort((a, b) => a.creadoEn.localeCompare(b.creadoEn))
      .map((f) => ({ id: f.id, nombreComercial: f.nombreComercial, estado: f.estado }) as unknown as NegocioEnRevisionDTO);
    return { items, paginacion: { pagina: query.pagina, limite: query.limite, total: items.length, totalPaginas: 1 } };
  }
}

const asRepo = (r: RevisionRepo): IModeracionRepository => r as unknown as IModeracionRepository;
const fila = (over: Partial<Fila> = {}): Fila => ({
  id: NEGOCIO_ID,
  nombreComercial: 'Almacén Don Pepe',
  propietarioId: 'owner-1',
  estado: 'pendiente',
  creadoEn: '2026-01-01T00:00:00.000Z',
  motivoRechazo: null,
  ...over,
});

describe('HU-12 moderación: revisión de negocios nuevos', () => {
  let repo: RevisionRepo;
  let notificador: RecordingNotificador;
  let resolver: ResolverRevisionNegocioUseCase;
  let listar: GetNegociosEnRevisionUseCase;

  beforeEach(() => {
    repo = new RevisionRepo();
    repo.filas.push(fila());
    notificador = new RecordingNotificador();
    resolver = new ResolverRevisionNegocioUseCase(asRepo(repo), notificador);
    listar = new GetNegociosEnRevisionUseCase(asRepo(repo));
  });

  describe('S2: resolver', () => {
    it('aprobar deja el negocio activo, sin motivo, y notifica negocioAprobado', async () => {
      const res = await resolver.execute(NEGOCIO_ID, { decision: 'aprobar' }, REVISOR);
      assert.equal(res.estado, 'activo');
      assert.equal(res.motivoRechazo, null);
      assert.equal(res.revisadoPorId, REVISOR);
      assert.deepEqual(notificador.eventos, [
        {
          tipo: 'aprobado',
          payload: { negocioId: NEGOCIO_ID, nombreComercial: 'Almacén Don Pepe', propietarioId: 'owner-1' },
        },
      ]);
    });

    it('rechazar guarda el motivo recortado y notifica negocioRechazado con el motivo', async () => {
      const res = await resolver.execute(NEGOCIO_ID, { decision: 'rechazar', motivo: '  Faltan fotos  ' }, REVISOR);
      assert.equal(res.estado, 'rechazado');
      assert.equal(res.motivoRechazo, 'Faltan fotos');
      assert.equal(notificador.eventos[0]?.tipo, 'rechazado');
      assert.equal((notificador.eventos[0]?.payload as NegocioRechazadoPayload).motivo, 'Faltan fotos');
    });

    it('el schema rechaza "rechazar" sin motivo', () => {
      assert.equal(resolverRevisionNegocioSchema.safeParse({ decision: 'rechazar' }).success, false);
      assert.equal(resolverRevisionNegocioSchema.safeParse({ decision: 'rechazar', motivo: 'ab' }).success, false);
    });

    it('un negocio inexistente responde 404 y no notifica', async () => {
      await assert.rejects(
        resolver.execute('no-existe', { decision: 'aprobar' }, REVISOR),
        (e: Error & { statusCode: number }) => e.statusCode === 404,
      );
      assert.equal(notificador.eventos.length, 0);
    });

    it('un negocio que no está pendiente responde 409 y no notifica', async () => {
      repo.filas[0] = fila({ estado: 'activo' });
      await assert.rejects(
        resolver.execute(NEGOCIO_ID, { decision: 'aprobar' }, REVISOR),
        (e: Error & { statusCode: number }) => e.statusCode === 409,
      );
      assert.equal(notificador.eventos.length, 0);
    });

    it('si otro revisor lo resolvió entre la lectura y la escritura responde 409', async () => {
      const original = repo.resolverRevisionNegocio.bind(repo);
      repo.resolverRevisionNegocio = async () => null;
      await assert.rejects(
        resolver.execute(NEGOCIO_ID, { decision: 'aprobar' }, REVISOR),
        (e: Error & { statusCode: number }) => e.statusCode === 409,
      );
      repo.resolverRevisionNegocio = original;
      assert.equal(notificador.eventos.length, 0);
    });

    it('un fallo del notificador no rompe la resolución', async () => {
      notificador.fallar = true;
      const res = await resolver.execute(NEGOCIO_ID, { decision: 'aprobar' }, REVISOR);
      assert.equal(res.estado, 'activo');
      assert.equal(repo.filas[0]?.estado, 'activo');
    });
  });

  describe('S2: listar', () => {
    it('por defecto lista pendientes, más antiguos primero', async () => {
      repo.filas.push(
        fila({ id: 'b', creadoEn: '2025-12-01T00:00:00.000Z' }),
        fila({ id: 'c', estado: 'rechazado' }),
      );
      const res = await listar.execute({ pagina: 1, limite: 10 });
      assert.equal(repo.ultimaQuery?.estado, 'pendiente');
      assert.deepEqual(res.items.map((i) => i.id), ['b', NEGOCIO_ID]);
    });

    it('acepta el filtro rechazado', async () => {
      repo.filas.push(fila({ id: 'c', estado: 'rechazado' }));
      const res = await listar.execute({ pagina: 1, limite: 10, estado: 'rechazado' });
      assert.deepEqual(res.items.map((i) => i.id), ['c']);
    });

    it('cualquier otro estado responde 400', async () => {
      await assert.rejects(
        listar.execute({ pagina: 1, limite: 10, estado: 'activo' }),
        (e: Error & { statusCode: number }) => e.statusCode === 400,
      );
    });
  });
});
