'use client';

import type { ComponentProps, ReactNode } from 'react';
import Link, { useLinkStatus } from 'next/link';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface PendingLinkBodyProps {
  icon?: ReactNode;
  iconClassName?: string;
  children: ReactNode;
}

function PendingLinkBody({ icon, iconClassName, children }: PendingLinkBodyProps) {
  const { pending } = useLinkStatus();

  return (
    <span
      aria-busy={pending || undefined}
      onClick={(event) => {
        if (pending) {
          event.preventDefault();
        }
      }}
      className={cn(
        'inline-flex h-full w-full items-center justify-center gap-1.5 transition-opacity',
        pending && 'pointer-events-none opacity-75',
      )}
    >
      {pending ? (
        <Loader2
          className={cn('h-3.5 w-3.5 shrink-0 animate-spin', iconClassName)}
          aria-hidden="true"
        />
      ) : (
        icon
      )}
      {children}
    </span>
  );
}

export interface PendingLinkProps extends Omit<ComponentProps<typeof Link>, 'children'> {
  icon?: ReactNode;
  iconClassName?: string;
  children: ReactNode;
}

/**
 * Link de Next.js con indicador de carga inline (`useLinkStatus`) mientras dura
 * la navegación hacia la ruta destino, evitando dobles clics.
 */
export function PendingLink({
  icon,
  iconClassName,
  children,
  ...linkProps
}: PendingLinkProps) {
  return (
    <Link {...linkProps}>
      <PendingLinkBody icon={icon} iconClassName={iconClassName}>
        {children}
      </PendingLinkBody>
    </Link>
  );
}
