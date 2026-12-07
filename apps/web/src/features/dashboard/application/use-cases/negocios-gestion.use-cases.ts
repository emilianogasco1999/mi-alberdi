import type { NegocioResponseDto } from '@mi-alberdi/shared';
import type {
  GuardarNegocioInput,
  INegociosGestionRepository,
  RubroOpcion,
} from '../../domain/repositories/negocios-gestion.repository.interface';

export class ListarMisNegociosUseCase {
  constructor(private readonly repository: INegociosGestionRepository) {}

  execute(signal?: AbortSignal): Promise<NegocioResponseDto[]> {
    return this.repository.listarMisNegocios(signal);
  }
}

export class ListarRubrosUseCase {
  constructor(private readonly repository: INegociosGestionRepository) {}

  execute(signal?: AbortSignal): Promise<RubroOpcion[]> {
    return this.repository.listarRubros(signal);
  }
}

export class GuardarNegocioUseCase {
  constructor(private readonly repository: INegociosGestionRepository) {}

  execute(input: GuardarNegocioInput): Promise<NegocioResponseDto> {
    return this.repository.guardar(input);
  }
}
