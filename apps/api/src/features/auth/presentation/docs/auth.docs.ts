/**
 * @openapi
 * tags:
 *   name: Auth
 *   description: Autenticación, registro y control de sesiones con Better Auth
 */

/**
 * @openapi
 * /api/auth/sign-in/email:
 *   post:
 *     summary: Iniciar sesión con email y contraseña (Better Auth)
 *     description: Autentica al usuario, emite la cookie segura HttpOnly `better-auth.session_token` y retorna el usuario y token de sesión.
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: admin@mialberdi.com.ar
 *               password:
 *                 type: string
 *                 example: AdminAlberdi2026!
 *     responses:
 *       200:
 *         description: Inicio de sesión exitoso. Retorna el usuario autenticado y emite la cookie de sesión.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 token:
 *                   type: string
 *                   description: Token de sesión emitido por Better Auth
 *                 user:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                     name:
 *                       type: string
 *                     email:
 *                       type: string
 *                     role:
 *                       type: string
 *                       example: admin
 *       401:
 *         description: Credenciales inválidas o usuario inexistente
 *       403:
 *         description: Correo electrónico no verificado (`requireEmailVerification` activo)
 */

/**
 * @openapi
 * /api/auth/sign-up/email:
 *   post:
 *     summary: Registro público de usuario con email y contraseña (Better Auth)
 *     description: >
 *       Crea una cuenta nueva con rol por defecto `vecino` y `emailVerified: false`,
 *       enviando automáticamente un correo electrónico con el enlace de verificación
 *       (expira en 1 hora, un solo uso). Protegido con `signUpRateLimiter` (máx. 10 intentos cada 15 min por IP).
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, email, password]
 *             properties:
 *               name:
 *                 type: string
 *                 example: Vecino Prueba
 *               email:
 *                 type: string
 *                 format: email
 *                 example: vecino@alberdi.com
 *               password:
 *                 type: string
 *                 example: PasswordSegura2026!
 *               callbackURL:
 *                 type: string
 *                 example: http://localhost:3000/verificar-email
 *     responses:
 *       200:
 *         description: Usuario registrado exitosamente (pendiente de verificación de correo)
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 token:
 *                   type: string
 *                   nullable: true
 *                 user:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                     name:
 *                       type: string
 *                     email:
 *                       type: string
 *                     emailVerified:
 *                       type: boolean
 *                       example: false
 *                     role:
 *                       type: string
 *                       example: vecino
 *       400:
 *         description: Datos inválidos
 *       422:
 *         description: El correo electrónico ya se encuentra registrado
 *       429:
 *         description: Límite de intentos de registro excedido (AUTH_RATE_LIMIT)
 */

/**
 * @openapi
 * /api/auth/get-session:
 *   get:
 *     summary: Obtener la sesión activa del usuario actual
 *     description: Recupera los datos del usuario y la sesión activa a partir de la cookie de sesión o cabecera Bearer.
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Sesión recuperada exitosamente (retorna null si no hay sesión activa)
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               nullable: true
 *               properties:
 *                 session:
 *                   type: object
 *                 user:
 *                   type: object
 */

/**
 * @openapi
 * /api/auth/sign-out:
 *   post:
 *     summary: Cerrar sesión activa (Better Auth)
 *     description: Revoca la sesión activa en base de datos e invalida las cookies de sesión del cliente.
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Sesión cerrada e invalidada exitosamente
 */

/**
 * @openapi
 * /api/auth/verify-email:
 *   get:
 *     summary: Verificar correo electrónico mediante token de un solo uso
 *     description: >
 *       Política de usuario sin verificar: mientras `emailVerified` sea `false`,
 *       el usuario puede navegar rutas públicas (catálogo, descubrimiento, mapa, búsqueda),
 *       pero no puede iniciar sesión (`requireEmailVerification: true` devuelve 403) ni operar rutas protegidas.
 *       Al verificar el token (expira en 1 hora, un solo uso), `autoSignInAfterVerification` inicia su sesión automáticamente.
 *     tags: [Auth]
 *     parameters:
 *       - in: query
 *         name: token
 *         required: true
 *         schema:
 *           type: string
 *         description: Token de verificación enviado por correo electrónico
 *       - in: query
 *         name: callbackURL
 *         required: false
 *         schema:
 *           type: string
 *         description: URL de redirección tras verificar el correo
 *     responses:
 *       200:
 *         description: Correo verificado exitosamente
 *       400:
 *         description: Token inválido o expirado
 */

/**
 * @openapi
 * /api/auth/send-verification-email:
 *   post:
 *     summary: Reenviar correo de verificación de email
 *     description: Reenvía el enlace de verificación al correo indicado. Protegido con rate limiting (máx. 5 intentos cada 15 minutos por IP).
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email]
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: vecino@alberdi.com
 *               callbackURL:
 *                 type: string
 *                 example: http://localhost:3000/verificar-email
 *     responses:
 *       200:
 *         description: Solicitud procesada (envía el correo si la cuenta existe y no está verificada)
 *       429:
 *         description: Límite de reenvíos excedido (AUTH_RATE_LIMIT)
 */

/**
 * @openapi
 * /api/auth/request-password-reset:
 *   post:
 *     summary: Solicitar correo de restablecimiento de contraseña (Better Auth)
 *     description: >
 *       Envía un correo con el enlace de restablecimiento de contraseña (token de un solo uso con
 *       expiración de 1 hora). Devuelve siempre una respuesta neutra HTTP 200 exista o no el email.
 *       Protegido con `passwordResetRateLimiter` (máx. 5 intentos cada 15 min por IP).
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email]
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: vecino@alberdi.com
 *               redirectTo:
 *                 type: string
 *                 example: http://localhost:3000/restablecer-contrasena
 *     responses:
 *       200:
 *         description: Solicitud procesada con respuesta neutra (no revela si el correo existe)
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *       429:
 *         description: Límite de solicitudes excedido (AUTH_RATE_LIMIT)
 */

/**
 * @openapi
 * /api/auth/reset-password:
 *   post:
 *     summary: Restablecer contraseña mediante token de un solo uso (Better Auth)
 *     description: >
 *       Valida y consume el token enviado por correo electrónico (expira en 1 hora, un solo uso)
 *       y actualiza la contraseña del usuario. Protegido con `authRateLimiter`.
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [newPassword, token]
 *             properties:
 *               newPassword:
 *                 type: string
 *                 example: PasswordNueva456!
 *               token:
 *                 type: string
 *                 description: Token de un solo uso recibido en el enlace de restablecimiento
 *     responses:
 *       200:
 *         description: Contraseña restablecida exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: boolean
 *                   example: true
 *       400:
 *         description: Token inválido, expirado o ya utilizado (o contraseña inválida)
 *       429:
 *         description: Límite de intentos excedido (AUTH_RATE_LIMIT)
 */

/**
 * @openapi
 * /api/auth/change-password:
 *   post:
 *     summary: Cambiar contraseña del usuario autenticado (Better Auth)
 *     description: >
 *       Permite al usuario autenticado cambiar su contraseña validando la contraseña actual.
 *       Opcionalmente revoca todas las demás sesiones activas (`revokeOtherSessions: true`).
 *       Envía automáticamente el correo de aviso "Tu contraseña fue actualizada".
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *       - cookieAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [currentPassword, newPassword]
 *             properties:
 *               currentPassword:
 *                 type: string
 *                 example: PasswordActual123!
 *               newPassword:
 *                 type: string
 *                 example: PasswordNueva456!
 *               revokeOtherSessions:
 *                 type: boolean
 *                 default: false
 *                 description: Si es true, cierra todas las demás sesiones activas del usuario
 *     responses:
 *       200:
 *         description: Contraseña actualizada exitosamente y aviso enviado por correo
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 token:
 *                   type: string
 *                   nullable: true
 *                 user:
 *                   type: object
 *       400:
 *         description: Contraseña actual incorrecta o nueva contraseña inválida
 *       401:
 *         description: No autenticado / Sesión inválida
 *       429:
 *         description: Demasiados intentos fallidos (AUTH_RATE_LIMIT)
 */


