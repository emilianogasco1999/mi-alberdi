export const EMERGENCIAS = [
  {
    id: 'bomberos',
    nombre: 'Bomberos Voluntarios',
    subtitulo: 'Cuartel Central · 24 hs',
    numero: '100',
  },
  {
    id: 'policia',
    nombre: 'Policía / Patrulla',
    subtitulo: 'Comisaría Alberdi · 24 hs',
    numero: '911',
  },
  {
    id: 'salud',
    nombre: 'Hospital Alberdi',
    subtitulo: 'Guardia y Ambulancia',
    numero: '107',
  },
  {
    id: 'guardia-urbana',
    nombre: 'Guardia Urbana',
    subtitulo: 'Patrullaje municipal · 24 hs',
    numero: '103',
  },
] as const;

export type EmergenciaId = (typeof EMERGENCIAS)[number]['id'];
