import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { parsearHtmlCofatuc } from '../infrastructure/services/cofatuc-scraper.service.js';

const COFATUC_FIXTURE_HTML = `
<!doctype html>
<html lang="es">
  <body>
    <h1 class="fdt-titulo">Farmacias de Turno - Miércoles 23 de Diciembre de 2026</h1>
    <p class="fdt-aviso">
      El turno comienza a las 08:00 hs   y finaliza
      a las 08:00 hs del día siguiente.
    </p>

    <section class="fdt-loc" data-loc="San Miguel de Tucumán">
      <article class="fdt-card">
        <div class="fdt-card-name"><span class="fdt-card-label">Farmacia</span> Del Centro</div>
        <p class="fdt-card-line">24 de Septiembre 500</p>
        <p class="fdt-card-line"><a href="tel:03814210000">0381 421-0000</a></p>
      </article>
    </section>

    <section class="fdt-loc" data-loc="Juan Bautista Alberdi">
      <article class="fdt-card">
        <div class="fdt-card-name"><span class="fdt-card-label">Farmacia</span> Alberdi Central</div>
        <p class="fdt-card-line">Av. Campero   245</p>
        <p class="fdt-card-line"><a href="tel:03865471234">03865 47-1234</a></p>
      </article>
      <article class="fdt-card">
        <div class="fdt-card-name"><span class="fdt-card-label">Farmacia</span> San Martín</div>
        <p class="fdt-card-line">Belgrano 120</p>
      </article>
      <article class="fdt-card">
        <div class="fdt-card-name"><span class="fdt-card-label">Farmacia</span> Alberdi Central</div>
        <p class="fdt-card-line">Duplicada 999</p>
      </article>
    </section>

    <section class="fdt-loc" data-loc="Concepción">
      <article class="fdt-card">
        <div class="fdt-card-name"><span class="fdt-card-label">Farmacia</span> Sur</div>
        <p class="fdt-card-line">San Martín 800</p>
        <p class="fdt-card-line"><a href="tel:03865421111">03865 42-1111</a></p>
      </article>
    </section>
  </body>
</html>
`;

describe('parsearHtmlCofatuc', () => {
  it('extrae únicamente las farmacias de Juan Bautista Alberdi, limpia labels y deduplica', () => {
    const resultado = parsearHtmlCofatuc(COFATUC_FIXTURE_HTML, '2026-12-23');

    assert.equal(resultado.fecha, '2026-12-23');
    assert.equal(
      resultado.tituloFecha,
      'Farmacias de Turno - Miércoles 23 de Diciembre de 2026',
    );
    assert.equal(
      resultado.avisoHorario,
      'El turno comienza a las 08:00 hs y finaliza a las 08:00 hs del día siguiente.',
    );
    assert.equal(resultado.farmacias.length, 2);

    assert.deepEqual(resultado.farmacias[0], {
      nombre: 'Alberdi Central',
      domicilio: 'Av. Campero 245',
      telefono: '03865 47-1234',
    });

    assert.deepEqual(resultado.farmacias[1], {
      nombre: 'San Martín',
      domicilio: 'Belgrano 120',
      telefono: null,
    });
  });

  it('tolera tildes y mayúsculas diferentes en data-loc', () => {
    const html = `
      <section class="fdt-loc" data-loc="JUAN BAUTISTÁ ALBÉRDI">
        <article class="fdt-card">
          <div class="fdt-card-name">Del Pueblo</div>
          <p class="fdt-card-line">Mitre 50</p>
          <p class="fdt-card-line"><a href="tel:03865479999">03865-479999</a></p>
        </article>
      </section>
    `;

    const resultado = parsearHtmlCofatuc(html, '2026-12-24');
    assert.equal(resultado.farmacias.length, 1);
    assert.equal(resultado.farmacias[0].nombre, 'Del Pueblo');
  });

  it('devuelve lista vacía si el listado no tiene sección de Juan Bautista Alberdi', () => {
    const resultado = parsearHtmlCofatuc(
      '<html><body><p class="fdt-aviso">Aviso</p></body></html>',
      '2026-12-23',
    );

    assert.equal(resultado.fecha, '2026-12-23');
    assert.deepEqual(resultado.farmacias, []);
  });

  it('lanza error si el HTML no es el listado de turnos', () => {
    assert.throws(
      () => parsearHtmlCofatuc('<html><h1>Sitio en mantenimiento</h1></html>', '2026-12-23'),
      /formato esperado/,
    );
  });
});
