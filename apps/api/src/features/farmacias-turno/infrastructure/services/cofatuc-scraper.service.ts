import * as cheerio from 'cheerio';
import type {
  FarmaciaTurnoScraped,
  ResultadoScrapingFarmaciasTurno,
} from '../../domain/entities/farmacia-turno.entity.js';
import type { ICofatucScraperService } from '../../domain/services/ICofatucScraperService.js';

const COFATUC_BASE_URL = 'https://cofatuc.org.ar/farmacias-de-turno-2/';
const LOCALIDAD_OBJETIVO = 'Juan Bautista Alberdi';
const FETCH_TIMEOUT_MS = 8000;

const USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

function normalizeText(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase();
}

function truncarTexto(texto: string | null, maxLength: number): string | null {
  if (!texto) {
    return null;
  }
  const limpio = texto.replace(/\s+/g, ' ').trim();
  if (!limpio) {
    return null;
  }
  return limpio.length > maxLength ? limpio.slice(0, maxLength) : limpio;
}

/**
 * Parsea el HTML de la página de turnos de COFATUC filtrando únicamente Juan Bautista Alberdi.
 */
export function parsearHtmlCofatuc(
  html: string,
  fechaIso: string,
): ResultadoScrapingFarmaciasTurno {
  const $ = cheerio.load(html);

  // Una página de mantenimiento o un rediseño no deben leerse como "sin turnos".
  if ($('.fdt-aviso, section.fdt-loc').length === 0) {
    throw new Error('La respuesta de COFATUC no tiene el formato esperado');
  }

  const tituloFecha = truncarTexto(
    $('.fdt-titulo').first().text() || $('h1').first().text(),
    160,
  );
  const avisoHorarioRaw = $('.fdt-aviso').first().text().replace(/\s+/g, ' ').trim();
  const avisoHorario = avisoHorarioRaw || null;

  const targetNorm = normalizeText(LOCALIDAD_OBJETIVO);
  const farmaciasMap = new Map<string, FarmaciaTurnoScraped>();

  $('section.fdt-loc').each((_, secElem) => {
    const locName = $(secElem).attr('data-loc') ?? '';
    if (normalizeText(locName) !== targetNorm) {
      return;
    }

    $(secElem)
      .find('article.fdt-card')
      .each((__, cardElem) => {
        const card = $(cardElem);
        const nameEl = card.find('.fdt-card-name').first().clone();
        nameEl.find('.fdt-card-label').remove();
        const nombre = truncarTexto(nameEl.text(), 180);

        if (!nombre) {
          return;
        }

        const telefonoEl = card.find('a[href^="tel:"]').first();
        const telefono = truncarTexto(telefonoEl.text(), 60);

        const domicilio = truncarTexto(
          card
            .find('.fdt-card-line')
            .filter((___, p) => $(p).find('a[href^="tel:"]').length === 0)
            .first()
            .text(),
          255,
        );

        const key = normalizeText(nombre);
        if (!farmaciasMap.has(key)) {
          farmaciasMap.set(key, {
            nombre,
            telefono,
            domicilio,
          });
        }
      });
  });

  return {
    fecha: fechaIso,
    tituloFecha,
    avisoHorario,
    farmacias: Array.from(farmaciasMap.values()),
  };
}

export class CofatucScraperService implements ICofatucScraperService {
  constructor(private readonly timeoutMs: number = FETCH_TIMEOUT_MS) {}

  async obtenerTurnosPorFecha(fechaIso: string): Promise<ResultadoScrapingFarmaciasTurno> {
    const url = `${COFATUC_BASE_URL}?fecha=${encodeURIComponent(fechaIso)}`;

    const response = await fetch(url, {
      headers: {
        'User-Agent': USER_AGENT,
        Accept: 'text/html,application/xhtml+xml',
      },
      signal: AbortSignal.timeout(this.timeoutMs),
    });

    if (!response.ok) {
      throw new Error(`COFATUC respondió HTTP ${response.status} ${response.statusText}`);
    }

    const html = await response.text();
    return parsearHtmlCofatuc(html, fechaIso);
  }
}
