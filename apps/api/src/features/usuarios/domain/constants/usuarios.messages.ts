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
} as const;
