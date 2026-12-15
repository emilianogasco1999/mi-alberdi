import type { NegocioDTO, NegocioResponseDto, NegocioResumenDTO } from '@mi-alberdi/shared';

type TipoUpper = NegocioResponseDto['tipo'];

const toUpperTipo = (tipoPerfil: string): TipoUpper => {
  const upper = tipoPerfil.toUpperCase();
  if (
    upper === 'COMERCIO' ||
    upper === 'OFICIO' ||
    upper === 'PROFESIONAL' ||
    upper === 'EMPRENDIMIENTO'
  ) {
    return upper;
  }
  return 'COMERCIO';
};

export const toNegocioResponseDto = (negocio: NegocioDTO): NegocioResponseDto => {
  const principal =
    negocio.ubicaciones?.find((u) => u.esPrincipal) ?? negocio.ubicaciones?.[0];
  const direccion = principal?.direccionEscrita ?? 'Juan Bautista Alberdi, Tucumán';

  return {
    id: negocio.id,
    slug: negocio.slug,
    nombre: negocio.nombreComercial,
    nombreComercial: negocio.nombreComercial,
    tipo: toUpperTipo(negocio.tipoPerfil),
    tipoPerfil: negocio.tipoPerfil,
    telefono: negocio.whatsappPrincipal,
    whatsappPrincipal: negocio.whatsappPrincipal,
    direccion,
    direccionEscrita: direccion,
    descripcion: negocio.descripcion,
    instagram: negocio.instagramHandle,
    instagramHandle: negocio.instagramHandle,
    whatsappMensajeDefault: negocio.whatsappMensajeDefault,
    telefonoLinea: negocio.telefonoLinea,
    emailContacto: negocio.emailContacto,
    facebookUrl: negocio.facebookUrl,
    tiktokHandle: negocio.tiktokHandle,
    sitioWebUrl: negocio.sitioWebUrl,
    mostrarWhatsapp: negocio.mostrarWhatsapp,
    mostrarTelefono: negocio.mostrarTelefono,
    mostrarEmail: negocio.mostrarEmail,
    mostrarInstagram: negocio.mostrarInstagram,
    mostrarFacebook: negocio.mostrarFacebook,
    mostrarTiktok: negocio.mostrarTiktok,
    mostrarSitioWeb: negocio.mostrarSitioWeb,
    logoUrl: negocio.logoUrl,
    bannerUrl: negocio.bannerUrl,
    rubroPrincipalId: negocio.rubroPrincipalId,
    estado: negocio.estado,
    motivoRechazo: negocio.motivoRechazo ?? null,
    planActual: negocio.planActual,
    creadoEn: negocio.creadoEn,
    actualizadoEn: negocio.actualizadoEn,
  };
};

export const resumenToNegocioResponseDto = (
  resumen: NegocioResumenDTO,
): NegocioResponseDto => {
  const direccion = resumen.direccionPrincipalResumen ?? 'Juan Bautista Alberdi, Tucumán';
  const now = new Date().toISOString();
  const instagram = resumen.instagramHandle ?? null;

  return {
    id: resumen.id,
    slug: resumen.slug,
    nombre: resumen.nombreComercial,
    nombreComercial: resumen.nombreComercial,
    tipo: toUpperTipo(resumen.tipoPerfil),
    tipoPerfil: resumen.tipoPerfil,
    telefono: resumen.whatsappPrincipal,
    whatsappPrincipal: resumen.whatsappPrincipal,
    direccion,
    direccionEscrita: direccion,
    descripcion: resumen.descripcion !== undefined ? resumen.descripcion : (resumen.eslogan ?? null),
    instagram,
    instagramHandle: instagram,
    whatsappMensajeDefault: resumen.whatsappMensajeDefault ?? null,
    telefonoLinea: resumen.telefonoLinea ?? null,
    emailContacto: resumen.emailContacto ?? null,
    facebookUrl: resumen.facebookUrl ?? null,
    tiktokHandle: resumen.tiktokHandle ?? null,
    sitioWebUrl: resumen.sitioWebUrl ?? null,
    mostrarWhatsapp: resumen.mostrarWhatsapp ?? true,
    mostrarTelefono: resumen.mostrarTelefono ?? true,
    mostrarEmail: resumen.mostrarEmail ?? true,
    mostrarInstagram: resumen.mostrarInstagram ?? true,
    mostrarFacebook: resumen.mostrarFacebook ?? true,
    mostrarTiktok: resumen.mostrarTiktok ?? true,
    mostrarSitioWeb: resumen.mostrarSitioWeb ?? true,
    logoUrl: resumen.logoUrl,
    bannerUrl: resumen.bannerUrl,
    rubroPrincipalId: resumen.rubroPrincipalId,
    rubroNombre: resumen.rubroNombre,
    estado: resumen.estado,
    motivoRechazo: resumen.motivoRechazo ?? null,
    planActual: resumen.planActual,
    creadoEn: resumen.creadoEn ?? now,
    actualizadoEn: resumen.actualizadoEn ?? now,
  };
};
