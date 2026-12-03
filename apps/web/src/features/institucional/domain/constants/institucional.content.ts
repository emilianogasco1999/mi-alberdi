export type PilarId = 'confianza' | 'cercania' | 'barrio';

export interface PilarInstitucional {
  id: PilarId;
  titulo: string;
  descripcion: string;
}

export interface MetricaEditorial {
  id: string;
  valor: string;
  etiqueta: string;
}

export interface PreguntaFrecuente {
  id: string;
  pregunta: string;
  respuesta: string;
}

export const NOSOTROS_HERO = {
  eyebrow: 'Nuestra historia',
  titulo: 'Conectamos al barrio con sus negocios',
  bajada:
    'Mi Alberdi nació para que cada comercio, profesional y vecino de Juan Bautista Alberdi se encuentre en un solo lugar, sin comisiones ni vueltas.',
} as const;

export const PILARES_INSTITUCIONALES: readonly PilarInstitucional[] = [
  {
    id: 'confianza',
    titulo: 'Confianza verificada',
    descripcion: 'Validamos cada negocio antes de publicarlo en la guía.',
  },
  {
    id: 'cercania',
    titulo: 'Cerca tuyo',
    descripcion: 'Todo lo que mostramos está a pocas cuadras tuyo.',
  },
  {
    id: 'barrio',
    titulo: 'Hecho por el barrio',
    descripcion: 'Un equipo de vecinos construye esta vidriera digital.',
  },
];

// Editorial placeholders aligned with Penpot '07 - Nosotros - Desktop' until live stats exist.
export const METRICAS_EDITORIALES: readonly MetricaEditorial[] = [
  {
    id: 'negocios-activos',
    valor: 'Decenas',
    etiqueta: 'Negocios activos en la plataforma',
  },
  {
    id: 'rubros',
    valor: '15',
    etiqueta: 'Rubros distintos representados',
  },
  {
    id: 'valoracion',
    valor: '4.8',
    etiqueta: 'Valoración promedio de los vecinos',
  },
];

export const METRICAS_ACTUALIZACION = 'Datos actualizados en noviembre de 2026';

export const FAQ_HEADER = {
  titulo: 'Preguntas frecuentes',
  bajada: 'Lo que más nos preguntan los vecinos y comerciantes',
} as const;

export const PREGUNTAS_FRECUENTES: readonly PreguntaFrecuente[] = [
  {
    id: 'por-que-usar',
    pregunta: '¿Por qué usar Mi Alberdi?',
    respuesta:
      'Porque reunimos en un solo lugar a todos los comercios, profesionales y servicios de Juan Bautista Alberdi, para que los vecinos encuentren todo más rápido y los negocios ganen visibilidad sin pagar comisiones por venta.',
  },
  {
    id: 'usuario-comercial-gratuito',
    pregunta: '¿Generar un usuario comercial es gratuito?',
    respuesta:
      'Sí. Podés registrarte y publicar tu negocio gratis en la guía, con acceso directo a tu WhatsApp y sin comisiones por ventas.',
  },
  {
    id: 'emergencias-farmacia',
    pregunta: '¿Dónde veo los teléfonos de emergencia y la farmacia de turno?',
    respuesta:
      'En la página principal de Mi Alberdi encontrás el acceso directo a los números de emergencia locales (Bomberos 100, Policía 911, Hospital Alberdi 107 y Guardia Urbana 103) y las utilidades barriales.',
  },
];

export const CTA_COMERCIANTES = {
  eyebrow: 'Para comercios y emprendedores',
  titulo: '¿Tenés un negocio o servicio en Alberdi?',
  descripcion:
    'Sumate a la vidriera digital de la ciudad. Sin comisiones por ventas, contacto directo por WhatsApp y herramientas para atraer nuevos clientes.',
  botonLabel: 'Quiero sumarme',
  botonHref: '/registro?returnUrl=/dashboard/negocios/nuevo',
} as const;
