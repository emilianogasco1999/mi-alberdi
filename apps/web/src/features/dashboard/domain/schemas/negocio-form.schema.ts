import { z } from 'zod';
import {
  direccionNegocioFieldSchema,
  instagramNegocioFieldSchema,
  nombreNegocioFieldSchema,
  TIPOS_PERFIL_COMERCIAL_VALUES,
  telefonoNegocioFieldSchema,
} from '@mi-alberdi/shared';

const vacioAUndefined = (valor: unknown) =>
  typeof valor === 'string' && valor.trim() === '' ? undefined : valor;

/** Same field rules as the API (shared schemas), plus the form-only fields. */
export const negocioFormSchema = z.object({
  nombre: nombreNegocioFieldSchema,
  tipoPerfil: z.enum(TIPOS_PERFIL_COMERCIAL_VALUES, {
    errorMap: () => ({ message: 'Elegí el tipo de negocio' }),
  }),
  rubroPrincipalId: z.string({ required_error: 'Elegí un rubro' }).uuid('Elegí un rubro'),
  telefono: telefonoNegocioFieldSchema,
  direccion: direccionNegocioFieldSchema,
  descripcion: z.string().trim().max(2000, 'Máximo 2000 caracteres').optional(),
  instagram: z.preprocess(vacioAUndefined, instagramNegocioFieldSchema),
  propietarioId: z.string().trim().optional(),
});

export type NegocioFormValues = z.infer<typeof negocioFormSchema>;
