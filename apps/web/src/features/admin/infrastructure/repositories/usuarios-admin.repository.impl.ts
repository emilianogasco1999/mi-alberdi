import type {
  ApiSuccessResponse,
  CrearUsuarioComercianteInput,
  ListadoPaginadoDTO,
  UsuarioPublicoDto,
} from '@mi-alberdi/shared';
import { apiClient } from '@/core/api/api.client';
import type {
  IUsuariosAdminRepository,
  ListarUsuariosParams,
  UsuarioAdminItem,
} from '../../domain/repositories/usuarios-admin.repository.interface';

export class UsuariosAdminRepositoryImpl implements IUsuariosAdminRepository {
  async listarUsuarios(
    params: ListarUsuariosParams = {},
  ): Promise<ListadoPaginadoDTO<UsuarioAdminItem>> {
    const { pagina = 1, limite = 10, q } = params;
    const { data } = await apiClient.get<
      ApiSuccessResponse<ListadoPaginadoDTO<UsuarioAdminItem>>
    >('/admin/usuarios', {
      params: {
        pagina,
        limite,
        ...(q ? { q } : {}),
      },
    });
    return data.data;
  }

  async crearComerciante(input: CrearUsuarioComercianteInput): Promise<UsuarioPublicoDto> {
    const { data } = await apiClient.post<ApiSuccessResponse<UsuarioPublicoDto>>(
      '/admin/usuarios',
      input,
    );
    return data.data;
  }
}
