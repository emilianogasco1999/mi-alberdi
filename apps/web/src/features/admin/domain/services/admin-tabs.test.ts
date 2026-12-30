import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { getAllowedTabs, resolveActiveTab } from './admin-tabs';

describe('getAllowedTabs', () => {
  it('admin ve todas las secciones, incluida la revisión de negocios', () => {
    assert.deepEqual(getAllowedTabs('admin'), [
      'revision',
      'pendientes',
      'activos',
      'usuarios',
      'reportes',
    ]);
  });

  it('moderador solo ve secciones de moderación (sin usuarios ni activos)', () => {
    assert.deepEqual(getAllowedTabs('moderador'), ['revision', 'pendientes', 'reportes']);
  });
});

describe('resolveActiveTab', () => {
  it('respeta la pestaña pedida si el rol la puede ver', () => {
    assert.equal(resolveActiveTab('usuarios', 'admin'), 'usuarios');
    assert.equal(resolveActiveTab('reportes', 'moderador'), 'reportes');
  });

  it('moderador que pide una pestaña oculta cae en la primera permitida', () => {
    assert.equal(resolveActiveTab('usuarios', 'moderador'), 'revision');
    assert.equal(resolveActiveTab('activos', 'moderador'), 'revision');
  });

  it('sin pestaña pedida usa "pendientes" (comportamiento previo del admin)', () => {
    assert.equal(resolveActiveTab(undefined, 'admin'), 'pendientes');
    assert.equal(resolveActiveTab(undefined, 'moderador'), 'pendientes');
  });
});
