import type { NegocioResponseDto } from '@mi-alberdi/shared';
import type { NegocioFormValues } from '../schemas/negocio-form.schema';

export interface RubroOpcion {
  id: string;
  nombre: string;
}

export interface GuardarNegocioInput {
  /** Present when editing an existing business. */
  id?: string;
  values: NegocioFormValues;
  logo?: File | null;
  banner?: File | null;
}

export interface INegociosGestionRepository {
  listarMisNegocios(signal?: AbortSignal): Promise<NegocioResponseDto[]>;
  listarRubros(signal?: AbortSignal): Promise<RubroOpcion[]>;
  guardar(input: GuardarNegocioInput): Promise<NegocioResponseDto>;
}
