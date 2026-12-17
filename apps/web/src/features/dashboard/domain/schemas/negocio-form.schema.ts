import { z } from 'zod';
import {
  direccionNegocioFieldSchema,
  emailContactoFieldSchema,
  facebookUrlFieldSchema,
  instagramNegocioFieldSchema,
  nombreNegocioFieldSchema,
  sitioWebUrlFieldSchema,
  TIPOS_PERFIL_COMERCIAL_VALUES,
  telefonoLineaFieldSchema,
  telefonoNegocioFieldSchema,
  tiktokHandleFieldSchema,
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
  telefonoLinea: z.preprocess(vacioAUndefined, telefonoLineaFieldSchema),
  emailContacto: z.preprocess(vacioAUndefined, emailContactoFieldSchema),
  direccion: direccionNegocioFieldSchema,
  descripcion: z.string().trim().max(2000, 'Máximo 2000 caracteres').optional(),
  instagram: z.preprocess(vacioAUndefined, instagramNegocioFieldSchema),
  facebookUrl: z.preprocess(vacioAUndefined, facebookUrlFieldSchema),
  tiktokHandle: z.preprocess(vacioAUndefined, tiktokHandleFieldSchema),
  sitioWebUrl: z.preprocess(vacioAUndefined, sitioWebUrlFieldSchema),
  mostrarWhatsapp: z.boolean().default(true),
  mostrarTelefono: z.boolean().default(true),
  mostrarEmail: z.boolean().default(true),
  mostrarInstagram: z.boolean().default(true),
  mostrarFacebook: z.boolean().default(true),
  mostrarTiktok: z.boolean().default(true),
  mostrarSitioWeb: z.boolean().default(true),
  propietarioId: z.string().trim().optional(),
});

export type NegocioFormValues = z.infer<typeof negocioFormSchema>;
