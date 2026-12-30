const TUCUMAN_TIMEZONE = 'America/Argentina/Tucuman';

const HORA_CAMBIO_TURNO = 8;

const tucumanDateFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: TUCUMAN_TIMEZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

/**
 * Obtiene la fecha calendario actual (YYYY-MM-DD) en zona horaria America/Argentina/Tucuman (UTC-3).
 */
export function obtenerFechaActualTucuman(now: Date = new Date()): string {
  const parts = tucumanDateFormatter.formatToParts(now);
  const year = parts.find((p) => p.type === 'year')?.value;
  const month = parts.find((p) => p.type === 'month')?.value;
  const day = parts.find((p) => p.type === 'day')?.value;

  if (!year || !month || !day) {
    throw new Error('No se pudo calcular la fecha actual para America/Argentina/Tucuman');
  }

  return `${year}-${month}-${day}`;
}

/**
 * Fecha del turno vigente: cada turno rige desde las 08:00 hasta las 08:00 del día siguiente.
 */
export function obtenerFechaTurnoTucuman(now: Date = new Date()): string {
  return obtenerFechaActualTucuman(new Date(now.getTime() - HORA_CAMBIO_TURNO * 60 * 60 * 1000));
}

/**
 * Suma (o resta) días a una fecha calendario YYYY-MM-DD usando aritmética UTC pura.
 */
export function sumarDiasFechaIso(fechaIso: string, dias: number): string {
  const date = parsearFechaDb(fechaIso);
  date.setUTCDate(date.getUTCDate() + dias);
  return formatearFechaDb(date);
}

/**
 * Convierte YYYY-MM-DD a Date UTC medianoche para columnas `@db.Date` de Prisma.
 */
export function parsearFechaDb(fechaIso: string): Date {
  const [year, month, day] = fechaIso.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}

/**
 * Formatea una instancia Date UTC a string YYYY-MM-DD.
 */
export function formatearFechaDb(date: Date): string {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Genera un enlace `tel:` limpio a partir de un teléfono textual o href crudo.
 */
export function normalizarTelefonoHref(telefono: string | null): string | null {
  if (!telefono) {
    return null;
  }

  const trimmed = telefono.trim();
  if (!trimmed) {
    return null;
  }

  const withoutPrefix = trimmed.replace(/^tel:/i, '').trim();
  const hasPlus = withoutPrefix.startsWith('+');
  const digits = withoutPrefix.replace(/\D/g, '');

  if (!digits) {
    return null;
  }

  return `tel:${hasPlus ? '+' : ''}${digits}`;
}
