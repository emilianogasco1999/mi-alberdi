import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { cambiarContrasenaSchema } from '@mi-alberdi/shared';
import { shouldShowMandatoryPasswordDialog } from './mandatory-password-change.js';

describe('SUB-FE-10.3: Cambio de contraseña obligatorio', () => {
  describe('cambiarContrasenaSchema (@mi-alberdi/shared)', () => {
    it('acepta contraseña actual, nueva válida y confirmación coincidente', () => {
      const result = cambiarContrasenaSchema.safeParse({
        currentPassword: 'TempPassword123',
        newPassword: 'NewPassword456',
        confirmPassword: 'NewPassword456',
      });
      assert.equal(result.success, true);
    });

    it('rechaza si la nueva contraseña es igual a la actual', () => {
      const result = cambiarContrasenaSchema.safeParse({
        currentPassword: 'SamePassword123',
        newPassword: 'SamePassword123',
        confirmPassword: 'SamePassword123',
      });
      assert.equal(result.success, false);
      if (!result.success) {
        assert.ok(
          result.error.issues.some(
            (i) => i.path.includes('newPassword') && i.message.includes('igual a la actual'),
          ),
        );
      }
    });

    it('rechaza si la confirmación no coincide', () => {
      const result = cambiarContrasenaSchema.safeParse({
        currentPassword: 'TempPassword123',
        newPassword: 'NewPassword456',
        confirmPassword: 'OtherPassword789',
      });
      assert.equal(result.success, false);
      if (!result.success) {
        assert.ok(result.error.issues.some((i) => i.path.includes('confirmPassword')));
      }
    });

    it('rechaza nueva contraseña débil (sin números o menor a 8 caracteres)', () => {
      const result = cambiarContrasenaSchema.safeParse({
        currentPassword: 'TempPassword123',
        newPassword: 'corta',
        confirmPassword: 'corta',
      });
      assert.equal(result.success, false);
      if (!result.success) {
        assert.ok(result.error.issues.some((i) => i.path.includes('newPassword')));
      }
    });

    it('rechaza contraseña actual vacía', () => {
      const result = cambiarContrasenaSchema.safeParse({
        currentPassword: '',
        newPassword: 'NewPassword456',
        confirmPassword: 'NewPassword456',
      });
      assert.equal(result.success, false);
      if (!result.success) {
        assert.ok(result.error.issues.some((i) => i.path.includes('currentPassword')));
      }
    });
  });

  describe('shouldShowMandatoryPasswordDialog', () => {
    it('muestra el dialog cuando la sesión indica debeCambiarContrasena=true', () => {
      assert.equal(
        shouldShowMandatoryPasswordDialog({
          sessionUser: { debeCambiarContrasena: true },
          isSessionPending: false,
          storeUser: null,
        }),
        true,
      );
    });

    it('oculta el dialog cuando la sesión indica debeCambiarContrasena=false incluso si el store quedó viejo', () => {
      assert.equal(
        shouldShowMandatoryPasswordDialog({
          sessionUser: { debeCambiarContrasena: false },
          isSessionPending: false,
          storeUser: { debeCambiarContrasena: true },
        }),
        false,
      );
    });

    it('muestra el dialog mientras carga la sesión si el store ya tenía debeCambiarContrasena=true', () => {
      assert.equal(
        shouldShowMandatoryPasswordDialog({
          sessionUser: null,
          isSessionPending: true,
          storeUser: { debeCambiarContrasena: true },
        }),
        true,
      );
    });

    it('oculta el dialog para usuarios no autenticados', () => {
      assert.equal(
        shouldShowMandatoryPasswordDialog({
          sessionUser: null,
          isSessionPending: false,
          storeUser: null,
        }),
        false,
      );
    });
  });
});
