import type {
  ActualizarPerfilInput,
  ApiSuccessResponse,
  UsuarioPublicoDto,
} from '@mi-alberdi/shared';
import { apiClient } from '@/core/api/api.client';
import type { IPerfilRepository } from '../../domain/repositories/perfil.repository.interface';

export class PerfilRepositoryImpl implements IPerfilRepository {
  async obtenerPerfil(): Promise<UsuarioPublicoDto> {
    const { data } = await apiClient.get<ApiSuccessResponse<UsuarioPublicoDto>>('/usuarios/perfil');
    return data.data;
  }

  async actualizarPerfil(input: ActualizarPerfilInput): Promise<UsuarioPublicoDto> {
    const { data } = await apiClient.patch<ApiSuccessResponse<UsuarioPublicoDto>>(
      '/usuarios/perfil',
      input,
    );
    return data.data;
  }
}
