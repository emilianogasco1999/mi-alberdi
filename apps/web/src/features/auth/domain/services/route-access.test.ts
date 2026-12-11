import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { canAccessRoute } from './route-access';

describe('canAccessRoute (guard de rutas privadas)', () => {
  it('vecino puede abrir el formulario de primer negocio y nada más del dashboard', () => {
    assert.equal(canAccessRoute('/dashboard/negocios/nuevo', 'vecino'), true);
    assert.equal(canAccessRoute('/dashboard/negocios/nuevo/', 'vecino'), true);
    assert.equal(canAccessRoute('/dashboard/negocios/nuevo//', 'vecino'), false);
    assert.equal(canAccessRoute('/dashboard', 'vecino'), false);
    assert.equal(canAccessRoute('/dashboard/negocios/abc/editar', 'vecino'), false);
    assert.equal(canAccessRoute('/dashboard/negocios/nuevo/extra', 'vecino'), false);
    assert.equal(canAccessRoute('/dashboard/negocios/nuevos', 'vecino'), false);
  });

  it('vecino nunca accede a /admin', () => {
    assert.equal(canAccessRoute('/admin', 'vecino'), false);
    assert.equal(canAccessRoute('/admin/usuarios', 'vecino'), false);
  });

  it('comerciante y admin conservan el acceso al dashboard', () => {
    for (const rol of ['comerciante', 'admin'] as const) {
      assert.equal(canAccessRoute('/dashboard', rol), true);
      assert.equal(canAccessRoute('/dashboard/negocios/nuevo', rol), true);
      assert.equal(canAccessRoute('/dashboard/negocios/abc/editar', rol), true);
    }
  });

  it('/admin sigue siendo exclusivo de admin', () => {
    assert.equal(canAccessRoute('/admin', 'admin'), true);
    assert.equal(canAccessRoute('/admin/usuarios', 'admin'), true);
    assert.equal(canAccessRoute('/admin', 'comerciante'), false);
    assert.equal(canAccessRoute('/admin', 'moderador'), false);
  });

  it('moderador accede solo al panel de moderación (/dashboard), no a la gestión de negocios (HU-12)', () => {
    assert.equal(canAccessRoute('/dashboard', 'moderador'), true);
    assert.equal(canAccessRoute('/dashboard/', 'moderador'), true);
    assert.equal(canAccessRoute('/dashboard/negocios/nuevo', 'moderador'), false);
    assert.equal(canAccessRoute('/dashboard/negocios/abc/editar', 'moderador'), false);
    assert.equal(canAccessRoute('/admin/usuarios', 'moderador'), false);
  });

  it('rutas públicas quedan abiertas para cualquier rol', () => {
    assert.equal(canAccessRoute('/', 'vecino'), true);
    assert.equal(canAccessRoute('/comercio/algo', 'vecino'), true);
  });
});
