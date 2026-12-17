import { Mail, Phone } from 'lucide-react';

/**
 * Bloque visible en las pantallas de recuperación para usuarios que no pueden
 * recuperar el acceso por email.
 */
export function SupportContactBox() {
  return (
    <div className="rounded-input border border-hairline bg-surface-faint px-4 py-3 text-xs text-muted">
      <p className="font-semibold text-ink">¿No podés recuperar tu cuenta?</p>
      <p className="mt-1">
        Escribinos a nuestro equipo de soporte para ayudarte a recuperar el acceso:
      </p>
      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5">
        <a
          href="mailto:soporte@mialberdi.com"
          className="inline-flex items-center gap-1.5 font-medium text-primary hover:underline"
        >
          <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          soporte@mialberdi.com
        </a>
        <a
          href="https://wa.me/5493865000000"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 font-medium text-primary hover:underline"
        >
          <Phone className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          +54 9 3865 00-0000
        </a>
      </div>
    </div>
  );
}
