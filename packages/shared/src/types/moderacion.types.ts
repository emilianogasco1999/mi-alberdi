import type {
  EstadoModeracion,
  EstadoNegocio,
  EstadoVerificacion,
  TipoPerfilComercial,
} from '../constants/domain.js';

export interface SolicitudVerificacionDTO {
  id: string;
  negocioId: string;
  nombreNegocio: string;
  solicitanteId: string;
  documentoFrenteUrl: string | null;
  comprobanteComercioUrl: string | null;
  notasSolicitante: string | null;
  estado: EstadoVerificacion;
  revisadoPorId: string | null;
  motivoRechazo: string | null;
  resueltoEn: string | null;
  creadoEn: string;
  actualizadoEn: string;
}

/** Row of `GET /api/moderacion/negocios` (businesses awaiting review, HU-12). */
export interface NegocioEnRevisionDTO {
  id: string;
  slug: string;
  nombreComercial: string;
  tipoPerfil: TipoPerfilComercial;
  rubroNombre: string;
  descripcion: string | null;
  whatsappPrincipal: string;
  direccionPrincipal: string | null;
  logoUrl: string | null;
  propietarioNombre: string;
  propietarioEmail: string;
  estado: EstadoNegocio;
  motivoRechazo: string | null;
  creadoEn: string;
}

/** Result of `PATCH /api/moderacion/negocios/:negocioId/resolver`. */
export interface NegocioRevisadoDTO {
  id: string;
  estado: EstadoNegocio;
  motivoRechazo: string | null;
  revisadoPorId: string;
  revisadoEn: string;
}

export interface ReporteModeracionDTO {
  id: string;
  negocioId: string | null;
  nombreNegocio: string | null;
  publicacionId: string | null;
  tituloPublicacion: string | null;
  opinionId: string | null;
  reportanteId: string | null;
  motivo: string;
  detalle: string | null;
  estado: EstadoModeracion;
  revisadoPorId: string | null;
  resolucionNota: string | null;
  creadoEn: string;
  actualizadoEn: string;
}

export interface FeedbackPlataformaDTO {
  id: string;
  usuarioId: string | null;
  nombreCompleto: string | null;
  email: string | null;
  mensaje: string;
  notasAdmin: string | null;
  leido: boolean;
  creadoEn: string;
}

export interface ListadoPaginadoDTO<T> {
  items: T[];
  paginacion: {
    pagina: number;
    limite: number;
    total: number;
    totalPaginas: number;
  };
}

