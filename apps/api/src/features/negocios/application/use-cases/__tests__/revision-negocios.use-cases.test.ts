import assert from 'node:assert/strict';
import { beforeEach, describe, it } from 'node:test';
import {
  ActualizarNegocioSchema,
  CrearNegocioSchema,
  type ActualizarNegocioInput,
  type AltaNegocioWizardInput,
} from '@mi-alberdi/shared';
import { InMemoryNegociosRepository } from '../../../infrastructure/repositories/in-memory-negocios.repository.js';
import { InMemoryRolUsuarioService } from '../../../infrastructure/services/in-memory-rol-usuario.service.js';
import { ActualizarNegocioUseCase } from '../actualizar-negocio.use-case.js';
import { AltaNegocioWizardUseCase } from '../alta-negocio-wizard.use-case.js';
import { CrearNegocioUseCase } from '../crear-negocio.use-case.js';
import { GetNegocioPublicoUseCase } from '../get-negocio-publico.use-case.js';
import { ListarMisNegociosUseCase } from '../listar-mis-negocios.use-case.js';

const PROPIETARIO_ID = '11111111-1111-4111-8111-111111111111';

const nuevoNegocio = () =>
  CrearNegocioSchema.parse({
    nombre: 'Almacén Don Pepe',
    tipo: 'COMERCIO',
    telefono: '+54 9 3865 112233',
    direccion: 'Av. Campero 450',
  });

const wizardInput = {
  negocio: { nombreComercial: 'Panadería La Espiga' },
  ubicacionPrincipal: { nombreSucursal: 'Casa Central', direccionEscrita: 'Av. Campero 100' },
} as AltaNegocioWizardInput;

describe('HU-12: Revisión de negocios nuevos antes de publicar', () => {
  let repository: InMemoryNegociosRepository;
  let crear: CrearNegocioUseCase;
  let wizard: AltaNegocioWizardUseCase;
  let actualizar: ActualizarNegocioUseCase;

  beforeEach(() => {
    repository = new InMemoryNegociosRepository();
    const roles = new InMemoryRolUsuarioService();
    crear = new CrearNegocioUseCase(repository, roles);
    wizard = new AltaNegocioWizardUseCase(repository, roles);
    actualizar = new ActualizarNegocioUseCase(repository);
  });

  describe('S1: estado inicial según quién crea el negocio', () => {
    it('un comerciante crea el negocio en estado pendiente', async () => {
      const creado = await crear.execute(PROPIETARIO_ID, nuevoNegocio(), 'comerciante');
      assert.equal(creado.estado, 'pendiente');
    });

    it('un vecino que crea su primer negocio lo deja en pendiente', async () => {
      const creado = await crear.execute(PROPIETARIO_ID, nuevoNegocio(), 'vecino');
      assert.equal(creado.estado, 'pendiente');
    });

    it('sin rol conocido el negocio queda en pendiente (falla cerrado)', async () => {
      const creado = await crear.execute(PROPIETARIO_ID, nuevoNegocio());
      assert.equal(creado.estado, 'pendiente');
    });

    it('un admin crea el negocio directamente activo', async () => {
      const creado = await crear.execute(PROPIETARIO_ID, nuevoNegocio(), 'admin');
      assert.equal(creado.estado, 'activo');
    });

    it('el alta por wizard de un comerciante queda en pendiente', async () => {
      const creado = await wizard.execute(PROPIETARIO_ID, wizardInput, 'comerciante');
      assert.equal(creado.estado, 'pendiente');
    });

    it('el alta por wizard de un admin queda activa', async () => {
      const creado = await wizard.execute(PROPIETARIO_ID, wizardInput, 'admin');
      assert.equal(creado.estado, 'activo');
    });

    it('un negocio pendiente no tiene ficha pública', async () => {
      const creado = await crear.execute(PROPIETARIO_ID, nuevoNegocio(), 'comerciante');
      await assert.rejects(() => new GetNegocioPublicoUseCase(repository).execute(creado.slug), {
        message: 'El perfil de negocio no fue encontrado',
      });
    });
  });

  describe('S7: el dueño no puede cambiar el estado editando su negocio', () => {
    it('el contrato de edición descarta el campo estado', () => {
      const parsed = ActualizarNegocioSchema.parse({ nombre: 'Nuevo nombre', estado: 'activo' });
      assert.equal('estado' in parsed, false);
    });

    it('aunque llegue estado en el input, un negocio pendiente sigue pendiente', async () => {
      const creado = await crear.execute(PROPIETARIO_ID, nuevoNegocio(), 'comerciante');
      const input = { nombre: 'Intento de autoaprobación', estado: 'activo' } as unknown as ActualizarNegocioInput;

      const actualizado = await actualizar.execute(creado.id, PROPIETARIO_ID, input);

      assert.equal(actualizado.estado, 'pendiente');
      assert.equal((await repository.findById(creado.id))?.estado, 'pendiente');
    });
  });

  describe('S6: un negocio rechazado vuelve a revisión cuando el dueño lo edita', () => {
    it('rechazado + edición del dueño => pendiente y sin motivo previo', async () => {
      const creado = await crear.execute(PROPIETARIO_ID, nuevoNegocio(), 'comerciante');
      await repository.update(creado.id, {}, { estado: 'rechazado', motivoRechazo: 'Faltan fotos' });

      const actualizado = await actualizar.execute(
        creado.id,
        PROPIETARIO_ID,
        ActualizarNegocioSchema.parse({ descripcion: 'Ahora con fotos' }),
      );

      assert.equal(actualizado.estado, 'pendiente');
      assert.equal(actualizado.motivoRechazo, null);
    });

    it('un negocio activo editado sigue activo (la revisión de ediciones es V2)', async () => {
      const creado = await crear.execute(PROPIETARIO_ID, nuevoNegocio(), 'admin');

      const actualizado = await actualizar.execute(
        creado.id,
        PROPIETARIO_ID,
        ActualizarNegocioSchema.parse({ descripcion: 'Cambio menor' }),
      );

      assert.equal(actualizado.estado, 'activo');
    });
  });

  describe('S3 (base): el dueño recibe estado y motivo en su listado', () => {
    it('listar mis negocios expone el motivo de rechazo', async () => {
      const creado = await crear.execute(PROPIETARIO_ID, nuevoNegocio(), 'comerciante');
      await repository.update(creado.id, {}, { estado: 'rechazado', motivoRechazo: 'Faltan fotos' });

      const [mio] = await new ListarMisNegociosUseCase(repository).execute(PROPIETARIO_ID);

      assert.equal(mio.estado, 'rechazado');
      assert.equal(mio.motivoRechazo, 'Faltan fotos');
    });
  });
});

describe('HU-12 S5: notificación al crear negocios', () => {
  const eventos: string[] = [];
  const notificador = {
    negocioCreado: async () => { eventos.push('creado'); },
    negocioAprobado: async () => undefined,
    negocioRechazado: async () => undefined,
  };

  beforeEach(() => { eventos.length = 0; });

  it('CrearNegocioUseCase notifica negocioCreado para un comerciante y no para un admin', async () => {
    const crear = new CrearNegocioUseCase(new InMemoryNegociosRepository(), new InMemoryRolUsuarioService(), notificador);
    await crear.execute(PROPIETARIO_ID, nuevoNegocio(), 'comerciante');
    assert.deepEqual(eventos, ['creado']);
    await crear.execute(PROPIETARIO_ID, nuevoNegocio(), 'admin');
    assert.deepEqual(eventos, ['creado']);
  });

  it('AltaNegocioWizardUseCase notifica negocioCreado solo si queda pendiente', async () => {
    const wizard = new AltaNegocioWizardUseCase(new InMemoryNegociosRepository(), new InMemoryRolUsuarioService(), notificador);
    await wizard.execute(PROPIETARIO_ID, wizardInput, 'comerciante');
    await wizard.execute(PROPIETARIO_ID, wizardInput, 'admin');
    assert.deepEqual(eventos, ['creado']);
  });

  it('un fallo del notificador no rompe la creación', async () => {
    const roto = { ...notificador, negocioCreado: async () => { throw new Error('boom'); } };
    const crear = new CrearNegocioUseCase(new InMemoryNegociosRepository(), new InMemoryRolUsuarioService(), roto);
    const creado = await crear.execute(PROPIETARIO_ID, nuevoNegocio(), 'comerciante');
    assert.equal(creado.estado, 'pendiente');
  });
});
