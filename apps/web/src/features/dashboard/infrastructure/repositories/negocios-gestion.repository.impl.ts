import type { NegocioResponseDto } from '@mi-alberdi/shared';
import { NegocioApiError } from '../../domain/errors/negocio-api-error';
import type {
  GuardarNegocioInput,
  INegociosGestionRepository,
  RubroOpcion,
} from '../../domain/repositories/negocios-gestion.repository.interface';

interface ApiEnvelope<T> {
  ok: boolean;
  data?: T;
  error?: { code?: string; message?: string };
}

/**
 * Calls the API through same-origin `/api/*` (rewritten to Express by next.config.ts), so the
 * Better Auth session cookie travels automatically and no CORS is involved.
 */
async function pedir<T>(url: string, init?: RequestInit): Promise<T> {
  const respuesta = await fetch(url, { credentials: 'same-origin', ...init });
  const cuerpo = (await respuesta.json().catch(() => null)) as ApiEnvelope<T> | null;

  if (!respuesta.ok || !cuerpo?.ok) {
    throw new NegocioApiError(
      respuesta.status,
      cuerpo?.error?.code ?? 'ERROR',
      cuerpo?.error?.message ?? 'Ocurrió un error inesperado. Intentá de nuevo.',
    );
  }
  return cuerpo.data as T;
}

export class NegociosGestionRepositoryImpl implements INegociosGestionRepository {
  listarMisNegocios(signal?: AbortSignal): Promise<NegocioResponseDto[]> {
    return pedir<NegocioResponseDto[]>('/api/negocios/mis-comercios', { signal });
  }

  listarRubros(signal?: AbortSignal): Promise<RubroOpcion[]> {
    return pedir<RubroOpcion[]>('/api/taxonomia/rubros', { signal });
  }

  guardar({ id, values, logo, banner }: GuardarNegocioInput): Promise<NegocioResponseDto> {
    const formData = new FormData();
    formData.append('nombre', values.nombre);
    formData.append('tipoPerfil', values.tipoPerfil);
    formData.append('rubroPrincipalId', values.rubroPrincipalId);
    formData.append('telefono', values.telefono);
    formData.append('direccion', values.direccion);

    // When editing, an empty description is sent so it can be cleared; optional fields that
    // are blank are otherwise omitted.
    if (values.descripcion || id) formData.append('descripcion', values.descripcion ?? '');
    if (values.instagram) formData.append('instagram', values.instagram);
    if (!id && values.propietarioId) formData.append('propietarioId', values.propietarioId);
    if (logo) formData.append('logo', logo);
    if (banner) formData.append('banner', banner);

    // No Content-Type header: the browser must set the multipart boundary itself.
    return pedir<NegocioResponseDto>(id ? `/api/negocios/${id}` : '/api/negocios', {
      method: id ? 'PUT' : 'POST',
      body: formData,
    });
  }
}
