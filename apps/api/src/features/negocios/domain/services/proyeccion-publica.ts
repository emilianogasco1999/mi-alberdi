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
