import { z } from 'zod';
import { ESTADOS_CUENTA_VALUES } from '../constants/roles.js';
import { USUARIOS_MESSAGES } from '../constants/usuarios.messages.js';
import { rolUsuarioSchema } from './user.schema.js';

export const estadoCuentaSchema = z.enum(ESTADOS_CUENTA_VALUES);

const PASSWORD_COMPLEXITY_REGEX = /^(?=.*[a-zA-Z])(?=.*\d)/;
const TELEFONO_REGEX = /^\+?[0-9\s\-()]{7,20}$/;

export const crearUsuarioComercianteSchema = z.object({
  nombre: z
    .string({ required_error: USUARIOS_MESSAGES.VALIDACION.NOMBRE_REQUERIDO })
    .trim()
    .min(2, USUARIOS_MESSAGES.VALIDACION.NOMBRE_MIN)
    .max(80, USUARIOS_MESSAGES.VALIDACION.NOMBRE_MAX),
  email: z
    .string({ required_error: USUARIOS_MESSAGES.VALIDACION.EMAIL_REQUERIDO })
    .trim()
    .toLowerCase()
    .email(USUARIOS_MESSAGES.VALIDACION.EMAIL_INVALIDO),
  password: z
    .string({ required_error: USUARIOS_MESSAGES.VALIDACION.PASSWORD_REQUERIDO })
    .min(8, USUARIOS_MESSAGES.VALIDACION.PASSWORD_MIN)
    .regex(
      PASSWORD_COMPLEXITY_REGEX,
      USUARIOS_MESSAGES.VALIDACION.PASSWORD_COMPLEJIDAD
    ),
});

export const CrearUsuarioComercianteSchema = crearUsuarioComercianteSchema;

export const usuarioPublicoSchema = z.object({
  id: z.string().uuid(),
  nombre: z.string().min(2).max(80),
  apellido: z.string().max(80).nullable().optional(),
  email: z.string().email(),
  telefono: z.string().max(30).nullable().optional(),
  avatarUrl: z.string().nullable().optional(),
  rol: rolUsuarioSchema,
  estado: estadoCuentaSchema,
  puedeProbarPremium: z.boolean(),
  debeCambiarContrasena: z.boolean().optional(),
  creadoEn: z.union([z.date(), z.string()]),
  actualizadoEn: z.union([z.date(), z.string()]),
});

export const UsuarioPublicoSchema = usuarioPublicoSchema;

export const actualizarPerfilSchema = z
  .object({
    nombre: z
      .string()
      .trim()
      .min(2, USUARIOS_MESSAGES.VALIDACION.NOMBRE_MIN)
      .max(80, USUARIOS_MESSAGES.VALIDACION.NOMBRE_MAX)
      .optional(),
    telefono: z
      .string()
      .trim()
      .max(30, USUARIOS_MESSAGES.VALIDACION.TELEFONO_MAX)
      .regex(TELEFONO_REGEX, USUARIOS_MESSAGES.VALIDACION.TELEFONO_INVALIDO)
      .nullable()
      .optional(),
  })
  .strict()
  .refine(
    (data) => data.nombre !== undefined || data.telefono !== undefined,
    { message: USUARIOS_MESSAGES.VALIDACION.PERFIL_SIN_CAMBIOS }
  );

export const ActualizarPerfilSchema = actualizarPerfilSchema;

export const cambiarContrasenaSchema = z
  .object({
    currentPassword: z
      .string({ required_error: 'Ingresá tu contraseña actual.' })
      .min(1, 'Ingresá tu contraseña actual.'),
    newPassword: z
      .string({ required_error: USUARIOS_MESSAGES.VALIDACION.PASSWORD_REQUERIDO })
      .min(8, USUARIOS_MESSAGES.VALIDACION.PASSWORD_MIN)
      .regex(
        PASSWORD_COMPLEXITY_REGEX,
        USUARIOS_MESSAGES.VALIDACION.PASSWORD_COMPLEJIDAD
      ),
    confirmPassword: z
      .string({ required_error: 'Confirmá tu nueva contraseña.' })
      .min(1, 'Confirmá tu nueva contraseña.'),
  })
  .refine((data) => data.newPassword !== data.currentPassword, {
    message: 'La nueva contraseña no puede ser igual a la actual.',
    path: ['newPassword'],
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Las contraseñas no coinciden.',
    path: ['confirmPassword'],
  });

export const CambiarContrasenaSchema = cambiarContrasenaSchema;

export const resetPasswordAdminResponseSchema = z.object({
  usuarioId: z.string().min(1),
  contrasenaTemporal: z.string().min(8),
  debeCambiarContrasena: z.literal(true),
});

export type CrearUsuarioComercianteInput = z.infer<
  typeof crearUsuarioComercianteSchema
>;
export type ActualizarPerfilInput = z.infer<typeof actualizarPerfilSchema>;
export type CambiarContrasenaInput = z.infer<typeof cambiarContrasenaSchema>;
export type UsuarioPublicoDto = z.infer<typeof usuarioPublicoSchema>;
export type ResetPasswordAdminResponseDto = z.infer<
  typeof resetPasswordAdminResponseSchema
>;
