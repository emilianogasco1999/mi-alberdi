import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { obtenerFechaTurnoTucuman } from './fechas-turno.util';

describe('obtenerFechaTurnoTucuman', () => {
  it('cambia de turno a las 08:00 de Tucumán, no a medianoche', () => {
    assert.equal(obtenerFechaTurnoTucuman(new Date('2026-12-24T10:59:00.000Z')), '2026-12-23');
    assert.equal(obtenerFechaTurnoTucuman(new Date('2026-12-24T11:00:00.000Z')), '2026-12-24');
  });
});
