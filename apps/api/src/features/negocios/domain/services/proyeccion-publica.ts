import type {
  HorarioNegocioDTO,
  HorarioPublicoDTO,
  UbicacionNegocioDTO,
  UbicacionPublicaDTO,
} from '@mi-alberdi/shared';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/** The public profile can be requested by UUID or by slug. */
export const esUuid = (identificador: string): boolean => UUID_REGEX.test(identificador);

/** Only an approved verification is public; pending or rejected states stay private. */
export const esVerificado = (verificacion: string): boolean => verificacion === 'aprobada';

export const proyectarUbicacionPublica = ({
  negocioId: _negocioId,
  activaPorPlan: _activaPorPlan,
  creadoEn: _creadoEn,
  ...publica
}: UbicacionNegocioDTO): UbicacionPublicaDTO => publica;

export const proyectarHorarioPublico = ({
  negocioId: _negocioId,
  ...publico
}: HorarioNegocioDTO): HorarioPublicoDTO => publico;

export interface ContactoConVisibilidad {
  whatsappPrincipal: string;
  whatsappMensajeDefault: string | null;
  telefonoLinea: string | null;
  emailContacto: string | null;
  instagramHandle: string | null;
  facebookUrl: string | null;
  tiktokHandle: string | null;
  sitioWebUrl: string | null;
  mostrarWhatsapp: boolean;
  mostrarTelefono: boolean;
  mostrarEmail: boolean;
  mostrarInstagram: boolean;
  mostrarFacebook: boolean;
  mostrarTiktok: boolean;
  mostrarSitioWeb: boolean;
}

export interface ContactoPublicoProyectado {
  whatsappPrincipal: string | null;
  whatsappMensajeDefault: string | null;
  telefonoLinea: string | null;
  emailContacto: string | null;
  instagramHandle: string | null;
  facebookUrl: string | null;
  tiktokHandle: string | null;
  sitioWebUrl: string | null;
}

/** Strips any contact channel whose visibility flag is `false` so hidden data never leaks publicly. */
export const proyectarContactoPublico = (
  c: ContactoConVisibilidad,
): ContactoPublicoProyectado => ({
  whatsappPrincipal: c.mostrarWhatsapp ? c.whatsappPrincipal : null,
  whatsappMensajeDefault: c.mostrarWhatsapp ? c.whatsappMensajeDefault : null,
  telefonoLinea: c.mostrarTelefono ? c.telefonoLinea : null,
  emailContacto: c.mostrarEmail ? c.emailContacto : null,
  instagramHandle: c.mostrarInstagram ? c.instagramHandle : null,
  facebookUrl: c.mostrarFacebook ? c.facebookUrl : null,
  tiktokHandle: c.mostrarTiktok ? c.tiktokHandle : null,
  sitioWebUrl: c.mostrarSitioWeb ? c.sitioWebUrl : null,
});
