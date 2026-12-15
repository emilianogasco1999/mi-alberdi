import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { perfilFormSchema, toActualizarPerfilInput } from './perfil.validation';

describe('perfilFormSchema & toActualizarPerfilInput', () => {
  it('acepta nombre válido y teléfono vacío convirtiéndolo a null', () => {
    const payload = toActualizarPerfilInput({
      nombre: '  Juan Pérez  ',
      telefono: '   ',
    });

    assert.deepEqual(payload, {
      nombre: 'Juan Pérez',
      telefono: null,
    });
  });

  it('acepta teléfono con formato argentino válido', () => {
    const payload = toActualizarPerfilInput({
      nombre: 'María Gómez',
      telefono: '+54 9 3865 12-3456',
    });

    assert.deepEqual(payload, {
      nombre: 'María Gómez',
      telefono: '+54 9 3865 12-3456',
    });
  });

  it('rechaza nombre menor a 2 caracteres o teléfono inválido', () => {
    const shortName = perfilFormSchema.safeParse({ nombre: 'A', telefono: '' });
    assert.equal(shortName.success, false);

    const badPhone = perfilFormSchema.safeParse({ nombre: 'Juan Pérez', telefono: 'abc' });
    assert.equal(badPhone.success, false);
  });
});
