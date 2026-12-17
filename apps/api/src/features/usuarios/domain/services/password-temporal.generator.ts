import { randomInt } from 'node:crypto';

const MAYUSCULAS = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
const MINUSCULAS = 'abcdefghijkmnopqrstuvwxyz';
const DIGITOS = '23456789';
const SIMBOLOS = '!@#$%&*';
const TODOS = `${MAYUSCULAS}${MINUSCULAS}${DIGITOS}${SIMBOLOS}`;
const LONGITUD_TEMPORAL = 12;

const pick = (pool: string): string => pool[randomInt(0, pool.length)];

/**
 * Genera una contraseña temporal aleatoria criptográficamente segura (>= 12 chars)
 * con al menos una mayúscula, una minúscula, un número y un símbolo.
 * Evita caracteres visualmente ambiguos (0/O, 1/l/I) para facilitar la entrega manual.
 */
export const generarContrasenaTemporal = (): string => {
  const chars = [pick(MAYUSCULAS), pick(MINUSCULAS), pick(DIGITOS), pick(SIMBOLOS)];

  while (chars.length < LONGITUD_TEMPORAL) {
    chars.push(pick(TODOS));
  }

  for (let i = chars.length - 1; i > 0; i -= 1) {
    const j = randomInt(0, i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }

  return chars.join('');
};
