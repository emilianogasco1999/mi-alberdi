import { z } from 'zod';
import { actualizarPerfilSchema, type ActualizarPerfilInput } from '@mi-alberdi/shared';

const TELEFONO_REGEX = /^\+?[0-9\s\-()]{7,20}$/;

export const perfilFormSchema = z.object({
  nombre: z
    .string({ required_error: 'El nombre es obligatorio' })
    .trim()
    .min(2, 'El nombre debe tener al menos 2 caracteres')
    .max(80, 'El nombre no puede superar los 80 caracteres'),
  telefono: z
    .string()
    .trim()
    .max(30, 'El teléfono no puede superar los 30 caracteres')
    .refine(
      (value) => value === '' || TELEFONO_REGEX.test(value),
      'Ingresá un teléfono válido (7 a 20 dígitos, puede incluir +, espacios o guiones)',
    ),
});

export type PerfilFormValues = z.infer<typeof perfilFormSchema>;

/**
 * Convierte los valores del formulario al payload validado por `actualizarPerfilSchema`
 * (`telefono` vacío se envía como `null` para limpiar el campo).
 */
export function toActualizarPerfilInput(values: PerfilFormValues): ActualizarPerfilInput {
  const parsed = perfilFormSchema.parse(values);
  return actualizarPerfilSchema.parse({
    nombre: parsed.nombre,
    telefono: parsed.telefono === '' ? null : parsed.telefono,
  });
}
