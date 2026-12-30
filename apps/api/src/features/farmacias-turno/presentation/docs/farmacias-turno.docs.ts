/**
 * @openapi
 * tags:
 *   name: Farmacias de Turno
 *   description: Consulta de farmacias de turno en Juan Bautista Alberdi (COFATUC)
 */

/**
 * @openapi
 * /api/farmacias-turno:
 *   get:
 *     summary: Obtener farmacias de turno de Juan Bautista Alberdi
 *     tags: [Farmacias de Turno]
 *     parameters:
 *       - in: query
 *         name: fecha
 *         required: false
 *         schema:
 *           type: string
 *           example: '2026-12-23'
 *         description: Fecha calendario YYYY-MM-DD (por defecto el turno vigente, que cambia a las 08:00 de Tucumán). Entre ayer y 14 días adelante
 *     responses:
 *       200:
 *         description: Turnos desde la copia en PostgreSQL; si tiene más de 6 horas se refresca en segundo plano
 *       400:
 *         description: Fecha inválida o fuera de rango
 *       503:
 *         description: COFATUC no disponible y sin copia guardada
 */
