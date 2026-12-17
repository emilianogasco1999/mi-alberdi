import assert from 'node:assert/strict';
import { beforeEach, describe, it } from 'node:test';
import { CrearNegocioSchema } from '@mi-alberdi/shared';
import { InMemoryNegociosRepository } from '../../../infrastructure/repositories/in-memory-negocios.repository.js';
import { InMemoryRolUsuarioService } from '../../../infrastructure/services/in-memory-rol-usuario.service.js';
import { CrearNegocioUseCase } from '../crear-negocio.use-case.js';
import { GetNegocioPublicoUseCase } from '../get-negocio-publico.use-case.js';

describe('HU-05: GetNegocioPublicoUseCase (ficha pública)', () => {
  const PROPIETARIO_ID = '11111111-1111-4111-8111-111111111111';

  let repository: InMemoryNegociosRepository;
  let getNegocioPublico: GetNegocioPublicoUseCase;
  let slug: string;
  let negocioId: string;

  beforeEach(async () => {
    repository = new InMemoryNegociosRepository();
    getNegocioPublico = new GetNegocioPublicoUseCase(repository);

    const creado = await new CrearNegocioUseCase(repository, new InMemoryRolUsuarioService()).execute(
      PROPIETARIO_ID,
      CrearNegocioSchema.parse({
        nombre: 'Phapatus Calzados',
        tipo: 'COMERCIO',
        telefono: '+54 9 3865 112233',
        direccion: 'Av. Campero 312',
      }),
      'admin',
    );
    slug = creado.slug;
    negocioId = creado.id;
  });

  it('devuelve la ficha de un negocio activo', async () => {
    const ficha = await getNegocioPublico.execute(slug);

    assert.equal(ficha.slug, slug);
    assert.equal(ficha.nombreComercial, 'Phapatus Calzados');
  });

  it('responde 404 si el slug no existe', async () => {
    await assert.rejects(() => getNegocioPublico.execute('no-existe'), {
      message: 'El perfil de negocio no fue encontrado',
    });
  });

  for (const estado of ['borrador', 'pendiente', 'rechazado', 'pausado', 'suspendido'] as const) {
    it(`responde 404 si el negocio está en estado "${estado}"`, async () => {
      await repository.update(negocioId, {}, { estado });

      await assert.rejects(() => getNegocioPublico.execute(slug), {
        message: 'El perfil de negocio no fue encontrado',
      });
    });
  }

  it('oculta en la ficha pública cualquier canal de contacto con mostrar* = false', async () => {
    await repository.update(negocioId, {
      telefonoLinea: '3865481122',
      emailContacto: 'contacto@phapatus.com.ar',
      instagramHandle: '@phapatus',
      facebookUrl: 'https://facebook.com/phapatus',
      tiktokHandle: 'phapatus.ok',
      sitioWebUrl: 'https://phapatus.com.ar',
      mostrarWhatsapp: false,
      mostrarEmail: false,
      mostrarTiktok: false,
    });

    const ficha = await getNegocioPublico.execute(slug);
    assert.equal(ficha.whatsappPrincipal, null);
    assert.equal(ficha.whatsappMensajeDefault, null);
    assert.equal(ficha.emailContacto, null);
    assert.equal(ficha.tiktokHandle, null);
    assert.equal(ficha.telefonoLinea, '3865481122');
    assert.equal(ficha.instagramHandle, '@phapatus');
    assert.equal(ficha.facebookUrl, 'https://facebook.com/phapatus');
    assert.equal(ficha.sitioWebUrl, 'https://phapatus.com.ar');
  });
});
