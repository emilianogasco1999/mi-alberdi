import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { ROLES_USUARIO } from '@mi-alberdi/shared';
import { parseRolUsuario } from './session-role';

describe('parseRolUsuario', () => {
  it('conserva los roles válidos definidos en ROLES_USUARIO', () => {
    assert.equal(parseRolUsuario(ROLES_USUARIO.ADMIN), ROLES_USUARIO.ADMIN);
    assert.equal(parseRolUsuario(ROLES_USUARIO.COMERCIANTE), ROLES_USUARIO.COMERCIANTE);
    assert.equal(parseRolUsuario(ROLES_USUARIO.MODERADOR), ROLES_USUARIO.MODERADOR);
    assert.equal(parseRolUsuario(ROLES_USUARIO.VECINO), ROLES_USUARIO.VECINO);
  });

  it('retorna vecino cuando el rol es nulo, indefinido o desconocido', () => {
    assert.equal(parseRolUsuario(null), ROLES_USUARIO.VECINO);
    assert.equal(parseRolUsuario(undefined), ROLES_USUARIO.VECINO);
    assert.equal(parseRolUsuario('superadmin'), ROLES_USUARIO.VECINO);
  });
});
