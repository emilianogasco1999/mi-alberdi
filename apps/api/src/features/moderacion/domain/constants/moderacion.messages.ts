export const moderacionMessages = {
  solicitarVerificacionSuccess: {
    statusCode: 201,
    message: 'Solicitud de verificación enviada exitosamente',
  },
  resolverVerificacionSuccess: {
    statusCode: 200,
    message: 'Solicitud de verificación resuelta exitosamente',
  },
  getSolicitudesSuccess: {
    statusCode: 200,
    message: 'Solicitudes de verificación obtenidas exitosamente',
  },
  crearReporteSuccess: {
    statusCode: 201,
    message: 'Reporte enviado a moderación exitosamente',
  },
  resolverReporteSuccess: {
    statusCode: 200,
    message: 'Reporte de moderación resuelto exitosamente',
  },
  getReportesSuccess: {
    statusCode: 200,
    message: 'Reportes de moderación obtenidos exitosamente',
  },
  crearFeedbackSuccess: {
    statusCode: 201,
    message: 'Feedback recibido exitosamente, ¡muchas gracias por tu aporte!',
  },
  marcarLeidoFeedbackSuccess: {
    statusCode: 200,
    message: 'Feedback marcado como leído exitosamente',
  },
  getFeedbackSuccess: {
    statusCode: 200,
    message: 'Listado de feedback obtenido exitosamente',
  },
  getNegociosEnRevisionSuccess: {
    statusCode: 200,
    message: 'Negocios en revisión obtenidos exitosamente',
  },
  resolverRevisionNegocioSuccess: {
    statusCode: 200,
    message: 'Revisión del negocio resuelta exitosamente',
  },
  negocioNoEncontrado: {
    statusCode: 404,
    message: 'El negocio no existe',
  },
  negocioYaResuelto: {
    statusCode: 409,
    message: 'El negocio ya fue revisado y no está pendiente',
  },
  estadoRevisionInvalido: {
    statusCode: 400,
    message: 'El estado debe ser pendiente o rechazado',
  },
} as const;

