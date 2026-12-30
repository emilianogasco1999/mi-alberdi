export const farmaciasTurnoMessages = {
  obtenerSuccess: {
    statusCode: 200,
    message: 'Farmacias de turno obtenidas exitosamente',
  },
  fechaFueraDeRango: {
    statusCode: 400,
    code: 'FARMACIAS_TURNO_FECHA_FUERA_DE_RANGO',
    message: 'La fecha debe estar entre ayer y los próximos 14 días',
  },
  fuenteNoDisponible: {
    statusCode: 503,
    code: 'FARMACIAS_TURNO_NO_DISPONIBLE',
    message: 'No pudimos consultar las farmacias de turno. Intentá nuevamente en unos minutos.',
  },
} as const;
