export const farmaciasTurnoMessages = {
  obtenerSuccess: {
    statusCode: 200,
    message: 'Farmacias de turno obtenidas exitosamente',
  },
  sincronizarSuccess: {
    statusCode: 200,
    message: 'Sincronización de farmacias de turno completada',
  },
  cronUnauthorized: {
    statusCode: 401,
    code: 'UNAUTHORIZED',
    message: 'Autenticación o secreto de cron inválido para sincronizar farmacias de turno',
  },
} as const;
