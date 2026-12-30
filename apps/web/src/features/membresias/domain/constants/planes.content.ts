import type { CodigoPlan } from '@mi-alberdi/shared';

export interface PlanVisualConfig {
  codigo: CodigoPlan;
  nombre: string;
  descripcion: string;
  precioMensualArs: number;
  precioSufijo: string;
  badge?: string;
  destacado?: boolean;
  precioPromoPrimerMesArs?: number;
  ctaLabel: string;
  features: readonly string[];
}

export const PLANES_HERO = {
  eyebrow: 'Sin comisiones por ventas',
  titulo: 'Hacé crecer tu negocio en Mi Alberdi',
  bajada:
    'Empezá gratis y sumá herramientas de visibilidad, cupones y estadísticas cuando quieras impulsar tus ventas.',
} as const;

export const PROMO_LANZAMIENTO = {
  texto: 'Promo Lanzamiento (20% OFF): $2.500 OFF el primer mes del Plan Premium.',
  cta: 'Aprovechar promo',
  descuentoLabel: '20% OFF primer mes',
} as const;

export const ROI_BANNER = {
  titulo: '¿Cuánto necesitás vender para recuperar tu suscripción?',
  clienteGanancia: '$5.000',
  clientesNecesarios: '3 clientes',
  planReferencia: 'Plan Premium',
} as const;

export const PLANES_CATALOGO_VISUAL: readonly PlanVisualConfig[] = [
  {
    codigo: 'gratis',
    nombre: 'PLAN FREE',
    descripcion: 'Perfil comercial básico para que los vecinos te encuentren.',
    precioMensualArs: 0,
    precioSufijo: '/ mes',
    ctaLabel: 'Empezar gratis',
    features: [
      'Nombre y descripción del negocio',
      'Ubicación y datos de contacto',
      'Enlaces a redes sociales',
      'Fotografías de presentación',
      'Acceso al buscador general',
      'Código QR personalizado',
    ],
  },
  {
    codigo: 'plata',
    nombre: 'PLAN VISIBILIDAD',
    descripcion: 'Perfil comercial completo para destacar en las búsquedas y el mapa.',
    precioMensualArs: 8500,
    precioSufijo: 'ARS / mes',
    ctaLabel: 'Elegir plan',
    features: [
      'Todo lo del Plan Free',
      'Prioridad en resultados de búsqueda',
      'Presencia destacada en el mapa interactivo',
    ],
  },
  {
    codigo: 'oro',
    nombre: 'PLAN PREMIUM',
    descripcion: 'Todas las herramientas para atraer clientes y liderar tu rubro.',
    precioMensualArs: 12500,
    precioSufijo: 'ARS / mes',
    badge: 'MÁS ELEGIDO',
    destacado: true,
    precioPromoPrimerMesArs: 10000,
    ctaLabel: 'Elegir plan',
    features: [
      'Todo lo del Plan Visibilidad',
      'Estadísticas de visitas e interacciones',
      'Publicidad mediante carrusel de logotipos',
      'Perfil comercial verificado',
      'Creación de cupones y promociones',
      'Gestión de turnos online',
      'Participación en campañas y sorteos',
    ],
  },
] as const;

export interface PaymentStatusFeedback {
  tipo: 'exito' | 'error';
  mensaje: string;
}

export const PAYMENT_STATUS_MESSAGES: Readonly<Record<string, PaymentStatusFeedback>> = {
  success: {
    tipo: 'exito',
    mensaje: '¡Pago completado con éxito! Tu plan se encuentra activo.',
  },
  failure: {
    tipo: 'error',
    mensaje: 'El pago fue cancelado o rechazado por Mercado Pago.',
  },
  pending: {
    tipo: 'exito',
    mensaje: 'Tu pago está pendiente de acreditación en Mercado Pago.',
  },
};

export function formatPrecioArs(monto: number): string {
  return `$${monto.toLocaleString('es-AR')}`;
}
