import { cn } from '@/lib/utils';

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn('rounded-chip bg-surface-soft motion-safe:animate-pulse', className)}
    />
  );
}

/** Skeleton para listados tipo tabla/cards (por defecto 5 filas visibles). */
export function ListRowSkeleton({
  count = 5,
  label = 'Cargando listado',
}: {
  count?: number;
  label?: string;
}) {
  return (
    <div role="status" aria-busy="true" aria-label={label} className="space-y-3">
      {Array.from({ length: count }, (_, idx) => (
        <div
          key={idx}
          className="flex flex-col gap-3 rounded-card border border-hairline bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="min-w-0 flex-1 space-y-2">
            <Skeleton className="h-4 w-48 max-w-full" />
            <Skeleton className="h-3 w-72 max-w-full" />
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <Skeleton className="h-9 w-24 rounded-full" />
          </div>
        </div>
      ))}
    </div>
  );
}

/** Skeleton para formularios cargados de forma diferida o esperando datos. */
export function FormSkeleton({ label = 'Cargando formulario' }: { label?: string }) {
  return (
    <div role="status" aria-busy="true" aria-label={label} className="space-y-5">
      {Array.from({ length: 4 }, (_, idx) => (
        <div key={idx} className="space-y-2">
          <Skeleton className="h-3 w-28" />
          <Skeleton className="h-11 w-full rounded-input" />
        </div>
      ))}
      <Skeleton className="h-[41px] w-full rounded-full" />
    </div>
  );
}

/** Skeleton para la página de planes y precios. */
export function PlanesSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Cargando planes"
      className="mx-auto max-w-6xl px-4 py-12 sm:px-6"
    >
      <div className="mx-auto mb-10 max-w-xl space-y-3 text-center">
        <Skeleton className="mx-auto h-8 w-64" />
        <Skeleton className="mx-auto h-4 w-80 max-w-full" />
      </div>
      <div className="grid gap-6 md:grid-cols-3">
        {Array.from({ length: 3 }, (_, idx) => (
          <div
            key={idx}
            className="space-y-4 rounded-panel border border-hairline bg-white p-6"
          >
            <Skeleton className="h-5 w-32" />
            <Skeleton className="h-8 w-24" />
            <div className="space-y-2 pt-2">
              <Skeleton className="h-3.5 w-full" />
              <Skeleton className="h-3.5 w-5/6" />
              <Skeleton className="h-3.5 w-4/6" />
            </div>
            <Skeleton className="mt-4 h-[41px] w-full rounded-full" />
          </div>
        ))}
      </div>
    </div>
  );
}
