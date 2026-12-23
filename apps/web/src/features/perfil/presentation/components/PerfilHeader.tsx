import type { RolUsuario, UsuarioPublicoDto } from '@mi-alberdi/shared';

export const ROL_LABELS: Record<RolUsuario, string> = {
  vecino: 'Vecino',
  comerciante: 'Comerciante',
  moderador: 'Moderador',
  admin: 'Administrador',
};

function getInitials(nombre: string, email: string): string {
  const words = nombre.trim().split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }
  if (words.length === 1 && words[0].length >= 2) {
    return words[0].slice(0, 2).toUpperCase();
  }
  return email.slice(0, 2).toUpperCase();
}

function formatFechaAlta(creadoEn: Date | string): string {
  const date = new Date(creadoEn);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('es-AR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(date);
}

interface PerfilHeaderProps {
  perfil: UsuarioPublicoDto;
}

export function PerfilHeader({ perfil }: PerfilHeaderProps) {
  const initials = getInitials(perfil.nombre, perfil.email);
  const fechaAlta = formatFechaAlta(perfil.creadoEn);
  const rolLabel = ROL_LABELS[perfil.rol] ?? perfil.rol;

  return (
    <section className="flex flex-col gap-4 rounded-panel border border-hairline bg-white p-6 sm:flex-row sm:items-center sm:gap-5">
      <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-primary font-display text-[22px] font-bold text-white">
        {initials}
      </div>

      <div className="min-w-0 space-y-1">
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="font-display text-2xl font-bold leading-tight text-ink sm:text-[28px]">
            Mi Perfil — {perfil.nombre}
          </h1>
          <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-primary">
            {rolLabel}
          </span>
        </div>
        <p className="truncate text-xs text-muted">
          {perfil.email}
          {fechaAlta ? ` · Miembro desde ${fechaAlta}` : ''}
        </p>
      </div>
    </section>
  );
}
