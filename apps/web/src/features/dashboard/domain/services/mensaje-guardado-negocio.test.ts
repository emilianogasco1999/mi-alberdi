import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { mensajeGuardadoNegocio } from './mensaje-guardado-negocio';

describe('mensajeGuardadoNegocio', () => {
  it('alta que queda activa (admin) informa que ya está publicado', () => {
    assert.equal(
      mensajeGuardadoNegocio({ esEdicion: false, nombre: 'Panadería', estado: 'activo' }),
      '"Panadería" ya está publicado',
    );
  });

  it('alta que queda pendiente informa que se envió a revisión', () => {
    const msg = mensajeGuardadoNegocio({ esEdicion: false, nombre: 'Panadería', estado: 'pendiente' });
    assert.match(msg, /enviado a revisión/);
    assert.doesNotMatch(msg, /ya está publicado/);
  });

  it('edición que queda activa conserva "Cambios guardados"', () => {
    assert.equal(
      mensajeGuardadoNegocio({ esEdicion: true, nombre: 'Panadería', estado: 'activo' }),
      'Cambios guardados',
    );
  });

  it('edición que vuelve a pendiente informa que volvió a revisión', () => {
    const msg = mensajeGuardadoNegocio({ esEdicion: true, nombre: 'Panadería', estado: 'pendiente' });
    assert.match(msg, /revisión/);
    assert.match(msg, /^Cambios guardados/);
  });
});
