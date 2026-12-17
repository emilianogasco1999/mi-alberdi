import type {
  CrearUsuarioComercianteInput,
  ListadoPaginadoDTO,
  UsuarioPublicoDto,
} from '@mi-alberdi/shared';

export interface UsuarioAdminItem {
  id: string;
  nombre: string;
  email: string;
  rol: string;
  activo: boolean;
  negociosCount: number;
  creadoEn: string;
}

export interface ListarUsuariosParams {
  pagina?: number;
  limite?: number;
  q?: string;
}

export interface ResetPasswordTemporalResult {
  usuarioId: string;
  contrasenaTemporal: string;
  debeCambiarContrasena: boolean;
}

export interface IUsuariosAdminRepository {
  listarUsuarios(params?: ListarUsuariosParams): Promise<ListadoPaginadoDTO<UsuarioAdminItem>>;
  crearComerciante(input: CrearUsuarioComercianteInput): Promise<UsuarioPublicoDto>;
  resetPasswordTemporal(usuarioId: string): Promise<ResetPasswordTemporalResult>;
}
