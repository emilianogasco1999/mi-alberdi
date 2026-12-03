'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface PaginationProps {
  pagina: number;
  totalPaginas: number;
  total?: number;
  limite?: number;
  onPageChange: (nextPage: number) => void;
  className?: string;
}

function getPageNumbers(pagina: number, totalPaginas: number): Array<number | 'ellipsis'> {
  if (totalPaginas <= 7) {
    return Array.from({ length: totalPaginas }, (_, i) => i + 1);
  }

  const pages: Array<number | 'ellipsis'> = [1];
  const start = Math.max(2, pagina - 1);
  const end = Math.min(totalPaginas - 1, pagina + 1);

  if (start > 2) pages.push('ellipsis');
  for (let i = start; i <= end; i += 1) {
    pages.push(i);
  }
  if (end < totalPaginas - 1) pages.push('ellipsis');

  pages.push(totalPaginas);
  return pages;
}

/**
 * Componente de paginación flat/outline según DESIGN.md.
 * Se oculta automáticamente si hay una sola página.
 */
export function Pagination({
  pagina,
  totalPaginas,
  total,
  limite = 10,
  onPageChange,
  className,
}: PaginationProps) {
  if (totalPaginas <= 1) return null;

  const pages = getPageNumbers(pagina, totalPaginas);
  const from = (pagina - 1) * limite + 1;
  const to = total !== undefined ? Math.min(pagina * limite, total) : pagina * limite;

  return (
    <div
      className={cn(
        'flex flex-col items-center justify-between gap-3 pt-2 sm:flex-row',
        className,
      )}
    >
      {total !== undefined ? (
        <p className="text-xs font-medium text-muted">
          Mostrando {from}–{to} de {total}
        </p>
      ) : (
        <span />
      )}

      <nav aria-label="Paginación" className="flex items-center gap-1.5">
        <button
          type="button"
          aria-label="Página anterior"
          disabled={pagina <= 1}
          onClick={() => onPageChange(pagina - 1)}
          className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-hairline bg-white text-ink-soft transition-colors hover:bg-surface-soft disabled:pointer-events-none disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        </button>

        {pages.map((item, idx) =>
          item === 'ellipsis' ? (
            <span key={`ellipsis-${idx}`} className="px-1.5 text-xs text-muted" aria-hidden="true">
              …
            </span>
          ) : (
            <button
              key={item}
              type="button"
              aria-current={item === pagina ? 'page' : undefined}
              onClick={() => onPageChange(item)}
              className={cn(
                'inline-flex h-8 min-w-8 items-center justify-center rounded-full px-2.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary',
                item === pagina
                  ? 'bg-primary text-white'
                  : 'border border-hairline bg-white text-ink-soft hover:bg-surface-soft',
              )}
            >
              {item}
            </button>
          ),
        )}

        <button
          type="button"
          aria-label="Página siguiente"
          disabled={pagina >= totalPaginas}
          onClick={() => onPageChange(pagina + 1)}
          className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-hairline bg-white text-ink-soft transition-colors hover:bg-surface-soft disabled:pointer-events-none disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </nav>
    </div>
  );
}
