import { z } from 'zod';
import { crearUsuarioComercianteSchema } from '@mi-alberdi/shared';

export const cambiarContrasenaSchema = z
  .object({
    currentPassword: z
      .string({ required_error: 'Ingresá tu contraseña actual.' })
      .min(1, 'Ingresá tu contraseña actual.'),
    newPassword: crearUsuarioComercianteSchema.shape.password,
    confirmPassword: z
      .string({ required_error: 'Confirmá tu nueva contraseña.' })
      .min(1, 'Confirmá tu nueva contraseña.'),
    revokeOtherSessions: z.boolean().default(false),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Las contraseñas no coinciden.',
    path: ['confirmPassword'],
  });

export type CambiarContrasenaFormValues = z.infer<typeof cambiarContrasenaSchema>;
