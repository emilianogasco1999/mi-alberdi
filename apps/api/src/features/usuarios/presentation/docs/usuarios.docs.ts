/**
 * @openapi
 * tags:
 *   name: Usuarios
 *   description: Gestión administrativa de usuarios y comerciantes en Mi Alberdi
 */

/**
 * @openapi
 * /api/admin/usuarios:
 *   post:
 *     summary: Alta manual de usuario comerciante por Administrador
 *     tags: [Usuarios]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [nombre, email, password]
 *             properties:
 *               nombre:
 *                 type: string
 *                 minLength: 2
 *                 maxLength: 80
 *                 example: Don Carlos Ferretería
 *               email:
 *                 type: string
 *                 format: email
 *                 example: carlos@ferreteria.com
 *               password:
 *                 type: string
 *                 minLength: 8
 *                 example: Password123
 *     responses:
 *       201:
 *         description: Usuario comerciante creado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 ok:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Usuario comerciante creado exitosamente
 *                 data:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                       format: uuid
 *                     nombre:
 *                       type: string
 *                     apellido:
 *                       type: string
 *                       nullable: true
 *                     email:
 *                       type: string
 *                     telefono:
 *                       type: string
 *                       nullable: true
 *                     avatarUrl:
 *                       type: string
 *                       nullable: true
 *                     rol:
 *                       type: string
 *                       example: comerciante
 *                     estado:
 *                       type: string
 *                       example: activo
 *                     puedeProbarPremium:
 *                       type: boolean
 *                       example: true
 *                     creadoEn:
 *                       type: string
 *                       format: date-time
 *                     actualizadoEn:
 *                       type: string
 *                       format: date-time
 *       400:
 *         description: Datos de entrada inválidos (Error de validación Zod)
 *       401:
 *         description: No autenticado / Token de acceso no proporcionado o inválido
 *       403:
 *         description: No autorizado / Requiere rol de Administrador
 *       409:
 *         description: El correo electrónico ya se encuentra registrado en el sistema
 */

/**
 * @openapi
 * /api/admin/usuarios/{id}/reset-password:
 *   post:
 *     summary: Generar contraseña temporal para un usuario (Admin / Moderador)
 *     description: >
 *       Genera automáticamente una contraseña temporal aleatoria en el servidor, la asigna al
 *       usuario indicado, revoca sus sesiones activas y lo marca con `debeCambiarContrasena: true`.
 *       No envía correo electrónico; devuelve la contraseña temporal una única vez para entrega manual.
 *     tags: [Usuarios]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del usuario al que se le restablece la contraseña
 *     responses:
 *       200:
 *         description: Contraseña temporal generada exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 ok:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Contraseña temporal generada exitosamente
 *                 data:
 *                   type: object
 *                   properties:
 *                     usuarioId:
 *                       type: string
 *                     contrasenaTemporal:
 *                       type: string
 *                       description: Contraseña temporal generada (devuelta una única vez)
 *                     debeCambiarContrasena:
 *                       type: boolean
 *                       example: true
 *       401:
 *         description: No autenticado / Sesión inválida
 *       403:
 *         description: No autorizado / Requiere rol de Administrador o Moderador
 *       404:
 *         description: Usuario no encontrado
 */

/**
 * @openapi
 * /api/usuarios/perfil:
 *   get:
 *     summary: Obtener el perfil propio del usuario autenticado
 *     tags: [Usuarios]
 *     security:
 *       - bearerAuth: []
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Perfil obtenido exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 ok:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Perfil obtenido exitosamente
 *                 data:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                       format: uuid
 *                     nombre:
 *                       type: string
 *                     apellido:
 *                       type: string
 *                       nullable: true
 *                     email:
 *                       type: string
 *                     telefono:
 *                       type: string
 *                       nullable: true
 *                     avatarUrl:
 *                       type: string
 *                       nullable: true
 *                     rol:
 *                       type: string
 *                       example: vecino
 *                     estado:
 *                       type: string
 *                       example: activo
 *                     puedeProbarPremium:
 *                       type: boolean
 *                     creadoEn:
 *                       type: string
 *                       format: date-time
 *                     actualizadoEn:
 *                       type: string
 *                       format: date-time
 *       401:
 *         description: No autenticado / Token de acceso no proporcionado o inválido
 *       404:
 *         description: Usuario no encontrado
 *   patch:
 *     summary: Actualizar datos editables del perfil propio (nombre y teléfono)
 *     tags: [Usuarios]
 *     security:
 *       - bearerAuth: []
 *       - cookieAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             additionalProperties: false
 *             properties:
 *               nombre:
 *                 type: string
 *                 minLength: 2
 *                 maxLength: 80
 *                 example: Juan Pérez
 *               telefono:
 *                 type: string
 *                 maxLength: 30
 *                 nullable: true
 *                 example: "+54 3865 123456"
 *     responses:
 *       200:
 *         description: Perfil actualizado exitosamente
 *       400:
 *         description: Datos inválidos, cuerpo vacío o campos no permitidos
 *       401:
 *         description: No autenticado / Token de acceso no proporcionado o inválido
 *       404:
 *         description: Usuario no encontrado
 */
