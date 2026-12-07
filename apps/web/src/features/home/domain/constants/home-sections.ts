export interface NegocioDestacadoItem {
  id: string;
  nombre: string;
  direccion: string;
  rubroNombre: string;
  rubroSlug: string;
  cupon: string;
  rating: string;
  abierto: boolean;
}

export const NEGOCIOS_DESTACADOS: readonly NegocioDestacadoItem[] = [
  {
    id: 'veterinaria-san-roque',
    nombre: 'Veterinaria San Roque',
    direccion: 'Av. Lidoro Quinteros 210',
    rubroNombre: 'Veterinaria',
    rubroSlug: 'salud-y-bienestar',
    cupon: '15% OFF Cupón',
    rating: '4.9',
    abierto: true,
  },
  {
    id: 'ferreteria-el-tornillo',
    nombre: 'Ferretería El Tornillo',
    direccion: 'Belgrano 620, Barrio Sur',
    rubroNombre: 'Servicios',
    rubroSlug: 'hogar-y-construccion',
    cupon: '15% OFF Cupón',
    rating: '5.0',
    abierto: true,
  },
  {
    id: 'panaderia-la-espiga',
    nombre: 'Panadería La Espiga',
    direccion: 'San Martín 185, Centro',
    rubroNombre: 'Gastronomía',
    rubroSlug: 'gastronomia',
    cupon: '15% OFF Cupón',
    rating: '4.8',
    abierto: true,
  },
  {
    id: 'phapatus-calzados',
    nombre: 'Phapatus Calzados',
    direccion: 'Av. Campero 312, Centro',
    rubroNombre: 'Indumentaria',
    rubroSlug: 'comercios-y-tiendas',
    cupon: '15% OFF Cupón',
    rating: '4.9',
    abierto: true,
  },
];

export interface TestimonioVecino {
  id: string;
  fecha: string;
  texto: string;
  autor: string;
  referencia: string;
}

export const TESTIMONIOS_VECINOS: readonly TestimonioVecino[] = [
  {
    id: 'testimonio-1',
    fecha: 'Ayer',
    texto:
      '“Las facturas calentitas a la tarde son un diez. Qué bueno poder ver el horario actualizado antes de salir.”',
    autor: 'Sofía Juárez',
    referencia: 'Sobre: Panadería La Espiga',
  },
  {
    id: 'testimonio-2',
    fecha: 'Hace 2 horas',
    texto:
      '“Siempre tienen todo lo que necesito para arreglos en casa y te asesoran sin apuro. Muy recomendables.”',
    autor: 'Jorge Díaz',
    referencia: 'Sobre: Ferretería El Tornillo',
  },
  {
    id: 'testimonio-3',
    fecha: 'Hace 15 min',
    texto:
      '“Excelente atención, me consiguieron el talle en el día y aproveché el 15% de descuento que vi acá en Mi Alberdi.”',
    autor: 'Lucía Morales',
    referencia: 'Sobre: Phapatus Calzados',
  },
];

export const FARMACIA_TURNO_ACTUAL = {
  eyebrow: 'Farmacia de Turno 24 hs · Hoy, Miércoles 25 de Nov',
  nombre: 'Farmacia del Centro',
  direccion: 'Av. Campero 245 (frente a la plaza)',
  telefono: '(03865) 471-234',
  telefonoHref: 'tel:+543865471234',
} as const;

export const CONTACTO_INFO = {
  telefono: '+54 9 3865 55-0123',
  telefonoHref: 'tel:+5493865550123',
  email: 'hola@mialberdi.com.ar',
  ubicacion: 'Juan Bautista Alberdi, Tucumán',
} as const;
