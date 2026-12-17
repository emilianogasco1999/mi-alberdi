export const usuariosMessages = {
  usuarioDuplicado: {
    statusCode: 409,
    message: 'El correo electrónico ya se encuentra registrado en el sistema',
  },
  crearExitoso: {
    statusCode: 201,
    message: 'Usuario comerciante creado exitosamente',
  },
  listarExitoso: {
    statusCode: 200,
    message: 'Usuarios listados exitosamente',
  },
  perfilObtenido: {
    statusCode: 200,
    message: 'Perfil obtenido exitosamente',
  },
  perfilActualizado: {
    statusCode: 200,
    message: 'Perfil actualizado exitosamente',
  },
  usuarioNoEncontrado: {
    statusCode: 404,
    message: 'Usuario no encontrado',
  },
  resetPasswordExitoso: {
    statusCode: 200,
    message: 'Contraseña temporal generada exitosamente',
  },
} as const;
