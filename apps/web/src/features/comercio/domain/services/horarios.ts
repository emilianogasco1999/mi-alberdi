import type { HorarioNegocioDTO } from '@mi-alberdi/shared';

const ZONA_HORARIA = 'America/Argentina/Tucuman';
const NOMBRES_DIA = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
/** Monday-first display order (diaSemana follows JS: 0 = Sunday). */
const ORDEN_DISPLAY = [1, 2, 3, 4, 5, 6, 0];
const DIA_POR_ABREVIATURA: Record<string, number> = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
};

type Tramo = readonly [apertura: string, cierre: string];

export interface FilaHorario {
  dias: string;
  texto: string;
}

export interface EstadoApertura {
  abierto: boolean;
  /** Closing time (HH:mm) of the current shift when open. */
  cierraA: string | null;
}

function getTramos(h: HorarioNegocioDTO): Tramo[] {
  if (h.cerrado) return [];

  const candidatos: Array<[string | null, string | null]> = h.horarioCorrido
    ? [[h.aperturaManana, h.cierreManana]]
    : [
        [h.aperturaManana, h.cierreManana],
        [h.aperturaTarde, h.cierreTarde],
      ];

  return candidatos.filter((t): t is [string, string] => Boolean(t[0] && t[1]));
}

function textoDe(h: HorarioNegocioDTO): string {
  if (h.cerrado) return 'Cerrado';
  const tramos = getTramos(h);
  return tramos.length > 0 ? tramos.map(([a, c]) => `${a} - ${c}`).join(' / ') : 'Consultar';
}

function etiquetaDias(dias: number[]): string {
  if (dias.length === 1) {
    const dia = dias[0];
    if (dia === 6) return 'Sábados';
    if (dia === 0) return 'Domingos';
    return NOMBRES_DIA[dia];
  }
  const primero = NOMBRES_DIA[dias[0]];
  const ultimo = NOMBRES_DIA[dias[dias.length - 1]];
  return dias.length === 2 ? `${primero} y ${ultimo}` : `${primero} a ${ultimo}`;
}

/** Keeps the schedule that applies to the main location (or to the whole business). */
function horariosAplicables(
  horarios: HorarioNegocioDTO[],
  ubicacionId: string | null,
): HorarioNegocioDTO[] {
  return horarios.filter((h) => h.ubicacionId === null || h.ubicacionId === ubicacionId);
}

/** Collapses consecutive days that share the same hours ("Lunes a Viernes"). */
export function agruparHorarios(
  horarios: HorarioNegocioDTO[],
  ubicacionId: string | null,
): FilaHorario[] {
  const porDia = new Map(horariosAplicables(horarios, ubicacionId).map((h) => [h.diaSemana, h]));
  const filas: Array<{ dias: number[]; texto: string }> = [];

  for (const dia of ORDEN_DISPLAY) {
    const horario = porDia.get(dia);
    if (!horario) continue;

    const texto = textoDe(horario);
    const ultima = filas[filas.length - 1];
    const consecutivo =
      ultima &&
      ORDEN_DISPLAY.indexOf(ultima.dias[ultima.dias.length - 1]) === ORDEN_DISPLAY.indexOf(dia) - 1;

    if (ultima && consecutivo && ultima.texto === texto) {
      ultima.dias.push(dia);
    } else {
      filas.push({ dias: [dia], texto });
    }
  }

  return filas.map(({ dias, texto }) => ({ dias: etiquetaDias(dias), texto }));
}

/** Evaluates "open now" in Alberdi's timezone, independent of the visitor's device clock. */
export function calcularAbiertoAhora(
  horarios: HorarioNegocioDTO[],
  ubicacionId: string | null,
  ahora: Date = new Date(),
): EstadoApertura {
  const partes = new Intl.DateTimeFormat('en-GB', {
    timeZone: ZONA_HORARIA,
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(ahora);

  const obtener = (tipo: string) => partes.find((p) => p.type === tipo)?.value ?? '';
  const dia = DIA_POR_ABREVIATURA[obtener('weekday')];
  const horaActual = `${obtener('hour')}:${obtener('minute')}`;

  const hoy = horariosAplicables(horarios, ubicacionId).find((h) => h.diaSemana === dia);
  const turno = hoy
    ? getTramos(hoy).find(([apertura, cierre]) => horaActual >= apertura && horaActual <= cierre)
    : undefined;

  return { abierto: Boolean(turno), cierraA: turno ? turno[1] : null };
}
