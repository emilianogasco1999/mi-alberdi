# ADR 0006: Módulo de Farmacias de Turno (COFATUC) con Persistencia Cache-First (HU-20)

- **Estado:** Aceptado
- **Fecha:** 2026-12-27
- **Autores:** Emiliano Gasco (@emilianogasco1999) & AI Assistant
- **Contexto del Ticket:** `HU-20` (POW-259) / `SUB-BE-20.1` (POW-260)

---

## 1. Contexto y Problema

La plataforma **Mi Alberdi** necesita mostrar en la Home y en una vista dedicada las **farmacias de turno de Juan Bautista Alberdi** con datos reales provenientes de COFATUC (`https://cofatuc.org.ar/farmacias-de-turno-2/?fecha=YYYY-MM-DD`).

Hacer scraping en cada visita de usuario acopla la latencia y disponibilidad de la Home al sitio externo y expone el sistema a caídas o bloqueos. Además, se requiere la posibilidad de realizar correcciones manuales en base de datos sin que una resincronización automática las sobrescriba.

---

## 2. Decisiones de Arquitectura Tomadas

### D1: Modelo Mínimo Exclusivo para Alberdi (YAGNI)
Se agrega el enum `FuenteTurnoFarmacia` (`cofatuc` | `manual`) y la tabla `farmacias_turno` en PostgreSQL sin columnas `ciudad` ni `negocio_id`, ya que el alcance es exclusivamente Juan Bautista Alberdi.
- Clave única compuesta: `@@unique([fecha, nombre])` para `upsert` idempotente.
- Índice en `fecha` para lecturas rápidas por día.

### D2: Scraper `cheerio` en `apps/api` con Resiliencia
Se porta el scraper original de referencia a `apps/api/src/features/farmacias-turno/infrastructure/services/cofatuc-scraper.service.ts`:
- Filtro fijo normalizado (sin tildes ni mayúsculas) por `"Juan Bautista Alberdi"`.
- Timeout explícito de red con `AbortSignal.timeout(8000)`.
- Deduplicación por nombre normalizado y limpieza de labels HTML (`.fdt-card-label`).
- Cálculo de fecha de "hoy" en zona horaria `America/Argentina/Tucuman` (UTC-3).

### D3: Estrategia Cache-First y Protección de Registros `manual`
- `GET /api/farmacias-turno?fecha=YYYY-MM-DD` (público): consulta primero PostgreSQL. Solo consulta COFATUC si no hay registros para esa fecha o si venció el cooldown de **6 horas**.
- `POST /api/farmacias-turno/sincronizar`: sincroniza **hoy + próximos 6 días** (configurable 1..14 días). Protegido por sesión Better Auth (`admin` / `moderador`) o header `x-cron-secret` (validado con `crypto.timingSafeEqual` cuando `CRON_SECRET` está configurado).
- Si COFATUC falla o devuelve una lista vacía, **no se sobrescriben ni eliminan** los turnos válidos previos.
- En cada sincronización dentro de una transacción Prisma, las filas con `fuente = 'manual'` nunca se actualizan ni eliminan; solo se reemplazan/limpian filas obsoletas con `fuente = 'cofatuc'`.

### D4: Contratos Compartidos en `packages/shared`
Se centralizan los esquemas Zod y DTOs en `packages/shared/src/schemas/farmacia-turno.schema.ts`:
- `ConsultarFarmaciasTurnoQuerySchema`
- `FarmaciaTurnoItemDto` (incluyendo `telefonoHref` normalizado `tel:...`)
- `FarmaciasTurnoRespuestaDto`
- `SincronizarFarmaciasTurnoBodySchema` / `SincronizarFarmaciasTurnoResultadoDto`

---

## 3. Consecuencias y Tradeoffs

- **Positivas:**
  - Respuestas rápidas desde PostgreSQL sin depender de COFATUC en cada request.
  - Resiliencia ante caídas temporales o cambios de HTML del proveedor externo.
  - Sin infraestructura extra: todo reside en el mismo backend desplegable.
  - Las correcciones manuales (`fuente = 'manual'`) sobreviven a cualquier resincronización.
- **Tradeoffs:**
  - Suma la dependencia liviana `cheerio` en `apps/api` (parser HTML puro sin navegador headless).
  - Si se quisiera desacoplar totalmente el scraping del backend en el futuro, bastaría reemplazar `ICofatucScraperService` o exponer un endpoint de ingesta alimentado por un cron externo.
