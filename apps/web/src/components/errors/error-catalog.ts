import { ROUTES } from '@/core/config/routes';

export const ERROR_SUPPORT_EMAIL = 'mialberdi.app@gmail.com';

export type ErrorStatusCode = 403 | 404 | 500;
export type ErrorTone = 'danger' | 'brand';
export type ErrorVisual = 'icon' | 'code';
export type ErrorCardSize = 'default' | 'wide';

export interface ErrorAction {
  label: string;
  href?: string;
  onClick?: () => void;
}

export interface ErrorContextBox {
  title: string;
  subtitle?: string;
}

export interface ErrorQuickLink {
  label: string;
  href: string;
}

export interface ErrorPageConfig {
  code: ErrorStatusCode;
  tone: ErrorTone;
  visual: ErrorVisual;
  cardSize: ErrorCardSize;
  badgeLabel?: string;
  title: string;
  description: string;
  primaryAction: ErrorAction;
  secondaryAction?: ErrorAction;
  quickLinksTitle?: string;
  showDefaultQuickLinks?: boolean;
}

export const ERROR_CATALOG: Record<ErrorStatusCode, ErrorPageConfig> = {
  403: {
    code: 403,
    tone: 'danger',
    visual: 'icon',
    cardSize: 'default',
    badgeLabel: 'ERROR HTTP 403 · SIN PERMISOS',
    title: 'Acceso denegado',
    description:
      'Tu sesión está activa, pero tu rol actual no tiene permisos para acceder a esta sección.',
    primaryAction: {
      label: 'Volver al inicio',
      href: ROUTES.home,
    },
    secondaryAction: {
      label: 'Ir a mi panel',
      href: ROUTES.dashboard,
    },
  },
  404: {
    code: 404,
    tone: 'brand',
    visual: 'code',
    cardSize: 'wide',
    title: 'No encontramos esta página',
    description:
      'El enlace puede estar roto, haber cambiado de dirección o el comercio ya no está disponible en Mi Alberdi.',
    primaryAction: {
      label: 'Volver al inicio',
      href: ROUTES.home,
    },
    secondaryAction: {
      label: 'Explorar negocios',
      href: ROUTES.negocios,
    },
    quickLinksTitle: 'Accesos rápidos en Juan Bautista Alberdi',
    showDefaultQuickLinks: true,
  },
  500: {
    code: 500,
    tone: 'danger',
    visual: 'code',
    cardSize: 'default',
    badgeLabel: 'ERROR HTTP 500 · ERROR DEL SERVIDOR',
    title: 'Algo salió mal',
    description:
      'Tuvimos un inconveniente técnico al procesar tu solicitud. Nuestro equipo ya fue notificado. Intentá nuevamente en unos minutos.',
    primaryAction: {
      label: 'Reintentar',
    },
    secondaryAction: {
      label: 'Volver al inicio',
      href: ROUTES.home,
    },
  },
};
