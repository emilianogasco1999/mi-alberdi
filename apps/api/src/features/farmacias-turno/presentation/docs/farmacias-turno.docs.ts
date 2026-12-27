/**
 * @openapi
 * tags:
 *   name: Farmacias de Turno
 *   description: Consulta y sincronización de farmacias de turno en Juan Bautista Alberdi (COFATUC)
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
 *         description: Fecha calendario YYYY-MM-DD (por defecto hoy en America/Argentina/Tucuman)
 *     responses:
 *       200:
 *         description: Turnos obtenidos desde PostgreSQL (con refresco cache-first si venció el cooldown)
 *       400:
 *         description: Parámetro fecha inválido
 */

/**
 * @openapi
 * /api/farmacias-turno/sincronizar:
 *   post:
 *     summary: Sincronizar farmacias de turno desde COFATUC (hoy + próximos 6 días)
 *     tags: [Farmacias de Turno]
 *     security:
 *       - bearerAuth: []
 *       - cookieAuth: []
 *     parameters:
 *       - in: header
 *         name: x-cron-secret
 *         required: false
 *         schema:
 *           type: string
 *         description: Secreto alternativo al token de sesión admin/moderador para ejecución por cron
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               dias:
 *                 type: integer
 *                 minimum: 1
 *                 maximum: 14
 *                 default: 7
 *               fechaInicio:
 *                 type: string
 *                 example: '2026-12-23'
 *     responses:
 *       200:
 *         description: Resumen de la sincronización por día
 *       401:
 *         description: No autenticado o secreto de cron inválido
 *       403:
 *         description: Sin permisos (requiere admin o moderador)
 */
