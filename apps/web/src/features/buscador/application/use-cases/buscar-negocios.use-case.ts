import type {
  BuscarNegociosParams,
  INegociosBusquedaRepository,
  ResultadoNegocios,
} from '../../domain/repositories/negocios-busqueda.repository.interface';

export class BuscarNegociosUseCase {
  constructor(private readonly repository: INegociosBusquedaRepository) {}

  execute(params: BuscarNegociosParams): Promise<ResultadoNegocios> {
    return this.repository.buscar({ ...params, q: params.q.trim() });
  }
}
