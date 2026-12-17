import { z } from 'zod';
import { crearUsuarioComercianteSchema } from '@mi-alberdi/shared';

export const forgotPasswordSchema = z.object({
  email: crearUsuarioComercianteSchema.shape.email,
});

export type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>;

export const resetPasswordSchema = z
  .object({
    newPassword: crearUsuarioComercianteSchema.shape.password,
    confirmPassword: z
      .string({ required_error: 'Confirmá tu nueva contraseña.' })
      .min(1, 'Confirmá tu nueva contraseña.'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Las contraseñas no coinciden.',
    path: ['confirmPassword'],
  });

export type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>;
