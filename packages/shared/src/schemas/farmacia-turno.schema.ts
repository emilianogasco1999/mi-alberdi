import { z } from 'zod';

const FECHA_ISO_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export function esFechaCalendarioValida(fecha: string): boolean {
  if (!FECHA_ISO_REGEX.test(fecha)) {
    return false;
  }

  const [yearStr, monthStr, dayStr] = fecha.split('-');
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);

  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) {
    return false;
  }

  const parsed = new Date(Date.UTC(year, month - 1, day));
  return (
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === day
  );
}

export const ConsultarFarmaciasTurnoQuerySchema = z.object({
  fecha: z
    .string()
    .trim()
    .refine(esFechaCalendarioValida, {
      message: 'La fecha debe tener formato YYYY-MM-DD válido',
    })
    .optional(),
});

export type ConsultarFarmaciasTurnoQuery = z.infer<typeof ConsultarFarmaciasTurnoQuerySchema>;

export const FarmaciaTurnoItemSchema = z.object({
  nombre: z.string(),
  domicilio: z.string().nullable(),
  telefono: z.string().nullable(),
  telefonoHref: z.string().nullable(),
});

export type FarmaciaTurnoItemDto = z.infer<typeof FarmaciaTurnoItemSchema>;

export const FarmaciasTurnoRespuestaSchema = z.object({
  fecha: z.string().regex(FECHA_ISO_REGEX),
  tituloFecha: z.string().nullable(),
  avisoHorario: z.string().nullable(),
  actualizadoEn: z.string().nullable(),
  farmacias: z.array(FarmaciaTurnoItemSchema),
});

export type FarmaciasTurnoRespuestaDto = z.infer<typeof FarmaciasTurnoRespuestaSchema>;
