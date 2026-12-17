import type {
  ActualizarNegocioInput,
  AltaNegocioWizardInput,
  ConfigurarHorariosSemanaInput,
  CrearNegocioInput,
  CreateNegocioInput,
  CreateSucursalInput,
  EstadoNegocio,
  HorarioNegocioDTO,
  NegocioDTO,
  NegocioMetodoPagoDTO,
  NegocioPublicoDTO,
  NegocioResumenDTO,
  UbicacionNegocioDTO,
  UpdateNegocioInput,
  UpdateSucursalInput,
} from '@mi-alberdi/shared';

/** State change applied together with an update. Never built from owner input (HU-12). */
export interface CambioEstadoNegocio {
  estado?: EstadoNegocio;
  motivoRechazo?: string | null;
}

export interface INegociosRepository {
  createFromWizard(
    propietarioId: string,
    input: AltaNegocioWizardInput,
    slug: string,
    qrCodeToken: string,
    afterCreate?: (tx: unknown) => Promise<void>,
    /** Initial state; implementations default to `pendiente` (fails closed). */
    estado?: EstadoNegocio,
  ): Promise<NegocioDTO>;

  createSimple(
    propietarioId: string,
    input: CreateNegocioInput | CrearNegocioInput,
    slug: string,
    qrCodeToken: string,
    afterCreate?: (tx: unknown) => Promise<void>,
    /** Initial state; implementations default to `pendiente` (fails closed). */
    estado?: EstadoNegocio,
  ): Promise<NegocioDTO>;

  findById(id: string): Promise<NegocioDTO | null>;
  /** Public profile by UUID or slug. Returns `null` unless the business exists and is `activo`. */
  findPublico(identificador: string): Promise<NegocioPublicoDTO | null>;
  findByPropietarioId(propietarioId: string): Promise<NegocioResumenDTO[]>;
  update(
    id: string,
    input: UpdateNegocioInput | ActualizarNegocioInput,
    cambioEstado?: CambioEstadoNegocio,
  ): Promise<NegocioDTO>;
  slugExists(slug: string): Promise<boolean>;

  // Sucursales
  countSucursales(negocioId: string): Promise<number>;
  createSucursal(negocioId: string, input: CreateSucursalInput): Promise<UbicacionNegocioDTO>;
  findSucursalById(sucursalId: string): Promise<UbicacionNegocioDTO | null>;
  updateSucursal(sucursalId: string, input: UpdateSucursalInput): Promise<UbicacionNegocioDTO>;
  deleteSucursal(sucursalId: string): Promise<void>;

  // Horarios
  configurarHorarios(
    negocioId: string,
    input: ConfigurarHorariosSemanaInput,
  ): Promise<HorarioNegocioDTO[]>;

  // Métodos de pago
  vincularMetodosPago(
    negocioId: string,
    metodos: { metodoPagoId: string; detalle?: string | null }[],
  ): Promise<NegocioMetodoPagoDTO[]>;
}
