import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface ScrollableListProps {
  children: ReactNode;
  className?: string;
}

/**
 * Contenedor scrolleable pensado para listados de hasta 10 ítems paginados,
 * dejando ~5 visibles a la vista y permitiendo scrollear el resto sin alargar la página.
 */
export function ScrollableList({ children, className }: ScrollableListProps) {
  return (
    <div className={cn('max-h-[412px] space-y-3 overflow-y-auto pr-1', className)}>
      {children}
    </div>
  );
}
