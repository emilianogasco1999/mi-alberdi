import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  generarOpcionesFechasTurno,
  obtenerFechaTurnoTucuman,
  resolverEstadoVista,
} from './fechas-turno.util';

describe('obtenerFechaTurnoTucuman', () => {
  it('cambia de turno a las 08:00 de Tucumán, no a medianoche', () => {
    assert.equal(obtenerFechaTurnoTucuman(new Date('2026-12-24T10:59:00.000Z')), '2026-12-23');
    assert.equal(obtenerFechaTurnoTucuman(new Date('2026-12-24T11:00:00.000Z')), '2026-12-24');
  });
});

describe('generarOpcionesFechasTurno', () => {
  it('arma las opciones a partir del turno vigente recibido', () => {
    const [hoy, manana] = generarOpcionesFechasTurno(2, '2026-12-31');

    assert.equal(hoy.etiquetaDia, 'Hoy 31/12');
    assert.equal(manana.fecha, '2027-01-01');
  });
});

describe('resolverEstadoVista', () => {
  const conFarmacias = { farmacias: [{}] };

  it('un error al refrescar no tapa las farmacias ya cargadas', () => {
    assert.equal(resolverEstadoVista(conFarmacias, true), 'lista');
  });

  it('distingue cargando, error y sin turnos', () => {
    assert.equal(resolverEstadoVista(undefined, false), 'cargando');
    assert.equal(resolverEstadoVista(undefined, true), 'error');
    assert.equal(resolverEstadoVista({ farmacias: [] }, false), 'vacio');
  });
});
