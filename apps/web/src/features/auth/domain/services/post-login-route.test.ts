import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { isSafeInternalPath, resolvePostLoginRoute } from './post-login-route';

describe('isSafeInternalPath', () => {
  it('acepta rutas internas válidas', () => {
    assert.equal(isSafeInternalPath('/'), true);
    assert.equal(isSafeInternalPath('/dashboard/negocios/nuevo'), true);
    assert.equal(isSafeInternalPath('/comercio/panaderia?tab=info'), true);
  });

  it('rechaza URLs externas, protocol-relative o con backslash (open redirect)', () => {
    assert.equal(isSafeInternalPath('https://evil.com'), false);
    assert.equal(isSafeInternalPath('http://evil.com/dashboard'), false);
    assert.equal(isSafeInternalPath('//evil.com'), false);
    assert.equal(isSafeInternalPath('/\\evil.com'), false);
    assert.equal(isSafeInternalPath('dashboard'), false);
  });
});

describe('resolvePostLoginRoute', () => {
  it('respeta returnUrl interno seguro para cualquier rol', () => {
    assert.equal(resolvePostLoginRoute('vecino', '/dashboard/negocios/nuevo'), '/dashboard/negocios/nuevo');
    assert.equal(resolvePostLoginRoute('comerciante', '/dashboard/negocios/nuevo'), '/dashboard/negocios/nuevo');
  });

  it('ignora returnUrl inseguro y usa la ruta home del rol', () => {
    assert.equal(resolvePostLoginRoute('vecino', 'https://evil.com'), '/');
    assert.equal(resolvePostLoginRoute('vecino', '//evil.com'), '/');
    assert.equal(resolvePostLoginRoute('comerciante', '//evil.com'), '/dashboard');
    assert.equal(resolvePostLoginRoute('admin', null), '/dashboard');
  });

  it('moderador aterriza en su panel de moderación (HU-12)', () => {
    assert.equal(resolvePostLoginRoute('moderador', null), '/dashboard');
    assert.equal(resolvePostLoginRoute('moderador', '//evil.com'), '/dashboard');
  });
});
