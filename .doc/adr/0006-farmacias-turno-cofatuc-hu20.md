# ADR 0006: Módulo de Farmacias de Turno (COFATUC) con copia persistida (HU-20)

- **Estado:** Aceptado
- **Fecha:** 2026-12-27 (revisado 2026-12-30)
- **Autores:** Emiliano Gasco (@emilianogasco1999) & AI Assistant
- **Contexto del Ticket:** `HU-20` (POW-259) / `SUB-BE-20.1` (POW-260)

## 1. Contexto y Problema

**Mi Alberdi** muestra las farmacias de turno de Juan Bautista Alberdi publicadas por COFATUC
(`https://cofatuc.org.ar/farmacias-de-turno-2/?fecha=YYYY-MM-DD`). Consultar el sitio en cada visita
ata la página a la latencia y disponibilidad de un tercero. El dato debe actualizarse solo, sin
correcciones manuales.

## 2. Decisiones

### D1: Una copia por fecha
La tabla `farmacias_turno` tiene una fila por fecha de turno: lista de farmacias (JSON), título,
aviso, última actualización correcta y último intento. La base es solo un respaldo del proveedor.

### D2: Actualización automática, sin cron
- Sin copia: la visita consulta COFATUC (timeout de 8 s). Si falla, responde 503.
- Copia de 6 a 24 horas: se responde con ella y se refresca en segundo plano.
- Copia vacía o de más de 24 horas: la visita espera la consulta; si falla, recibe la copia.
- Tras un intento, no se vuelve a consultar esa fecha antes de 5 minutos.
- Una lista vacía nunca reemplaza una copia con farmacias.
- Las visitas simultáneas comparten una sola consulta (por instancia del proceso).

### D3: Turno de 08:00 a 08:00
La fecha vigente cambia a las 08:00 de `America/Argentina/Tucuman`.

### D4: Fechas acotadas
`GET /api/farmacias-turno?fecha=` acepta desde el día anterior hasta 14 días adelante.

## 3. Consecuencias

- **Positivas:** la página sigue disponible si COFATUC cae, siempre que exista copia; no hay
  credenciales de cron ni pantalla de administración que mantener.
- **Tradeoffs:** una fecha sin copia sigue dependiendo de COFATUC; una copia puede quedar
  desactualizada mientras la fuente falle (la interfaz muestra la última actualización); un error
  publicado por COFATUC no se puede corregir desde la plataforma.
