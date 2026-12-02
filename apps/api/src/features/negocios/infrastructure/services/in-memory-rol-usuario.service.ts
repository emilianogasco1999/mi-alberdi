import type { IRolUsuarioService } from '../../domain/ports/rol-usuario.service.port.js';

/** Implementación en memoria para tests: registra a quién se promovió. */
export class InMemoryRolUsuarioService implements IRolUsuarioService {
  readonly promovidos: string[] = [];

  async promoverVecinoAComerciante(usuarioId: string, _tx?: unknown): Promise<void> {
    this.promovidos.push(usuarioId);
  }
}
