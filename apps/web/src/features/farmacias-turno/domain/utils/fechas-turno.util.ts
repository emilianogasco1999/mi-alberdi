const TUCUMAN_TIMEZONE = 'America/Argentina/Tucuman';

const HORA_CAMBIO_TURNO = 8;

const fechaIsoFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: TUCUMAN_TIMEZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

const diaSemanaCortoFormatter = new Intl.DateTimeFormat('es-AR', {
  timeZone: 'UTC',
  weekday: 'short',
});

const fechaLargaFormatter = new Intl.DateTimeFormat('es-AR', {
  timeZone: 'UTC',
  weekday: 'long',
  day: 'numeric',
  month: 'long',
});

export interface OpcionFechaTurno {
  fecha: string;
  etiquetaCorta: string;
  etiquetaDia: string;
  subtitulo: string;
}

export function obtenerFechaHoyTucuman(now: Date = new Date()): string {
  const parts = fechaIsoFormatter.formatToParts(now);
  const year = parts.find((p) => p.type === 'year')?.value;
  const month = parts.find((p) => p.type === 'month')?.value;
  const day = parts.find((p) => p.type === 'day')?.value;

  if (!year || !month || !day) {
    return now.toISOString().slice(0, 10);
  }

  return `${year}-${month}-${day}`;
}

export function sumarDiasFechaIso(fechaIso: string, dias: number): string {
  const [year, month, day] = fechaIso.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  date.setUTCDate(date.getUTCDate() + dias);
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function capitalizar(texto: string): string {
  if (!texto) return texto;
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

export function formatearFechaLargaEs(fechaIso: string): string {
  const [year, month, day] = fechaIso.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return capitalizar(fechaLargaFormatter.format(date));
}

/**
 * Fecha del turno vigente: cada turno rige desde las 08:00 hasta las 08:00 del día siguiente.
 */
export function obtenerFechaTurnoTucuman(now: Date = new Date()): string {
  return obtenerFechaHoyTucuman(new Date(now.getTime() - HORA_CAMBIO_TURNO * 60 * 60 * 1000));
}

export type EstadoVistaTurnos = 'cargando' | 'error' | 'lista' | 'vacio';

/** Los datos ya cargados tienen prioridad sobre un error al refrescarlos. */
export function resolverEstadoVista(
  data: { farmacias: unknown[] } | undefined,
  isError: boolean,
): EstadoVistaTurnos {
  if (data) return data.farmacias.length > 0 ? 'lista' : 'vacio';
  return isError ? 'error' : 'cargando';
}

export function generarOpcionesFechasTurno(
  cantidadDias: number,
  hoy: string,
): OpcionFechaTurno[] {
  return Array.from({ length: cantidadDias }, (_, index) => {
    const fecha = sumarDiasFechaIso(hoy, index);
    const [year, month, day] = fecha.split('-').map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));
    const diaSemana = capitalizar(diaSemanaCortoFormatter.format(date).replace('.', ''));
    const ddmm = `${String(day).padStart(2, '0')}/${String(month).padStart(2, '0')}`;

    let etiquetaCorta = diaSemana;
    if (index === 0) etiquetaCorta = 'Hoy';
    else if (index === 1) etiquetaCorta = 'Mañana';

    return {
      fecha,
      etiquetaCorta,
      etiquetaDia: `${etiquetaCorta} ${ddmm}`,
      subtitulo: formatearFechaLargaEs(fecha),
    };
  });
}

export function formatearActualizadoEn(iso: string | null): string | null {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;

  return new Intl.DateTimeFormat('es-AR', {
    timeZone: TUCUMAN_TIMEZONE,
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}
