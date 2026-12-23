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

/** Skeleton para la página de planes y precios (basado en V06 - Precios y Planes Carga). */
export function PlanesSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Cargando planes"
      className="mx-auto max-w-7xl space-y-10 bg-white px-4 py-10 sm:px-8 sm:py-14 lg:px-12"
    >
      <Skeleton className="h-4 w-40" />
      <div className="mx-auto max-w-2xl space-y-3 text-center">
        <Skeleton className="mx-auto h-4 w-44 rounded-full" />
        <Skeleton className="mx-auto h-12 w-96 max-w-full rounded-input" />
        <Skeleton className="mx-auto h-4 w-full max-w-lg rounded-full" />
      </div>
      <Skeleton className="h-14 w-full rounded-panel" />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {Array.from({ length: 3 }, (_, idx) => (
          <div
            key={idx}
            className="space-y-4 rounded-panel border border-hairline bg-white p-6"
          >
            <Skeleton className="h-6 w-36" />
            <Skeleton className="h-4 w-56 max-w-full" />
            <Skeleton className="h-10 w-28" />
            <div className="space-y-2.5 pt-2">
              <Skeleton className="h-3.5 w-full" />
              <Skeleton className="h-3.5 w-11/12" />
              <Skeleton className="h-3.5 w-5/6" />
              <Skeleton className="h-3.5 w-4/6" />
            </div>
            <Skeleton className="mt-6 h-[41px] w-full rounded-full" />
          </div>
        ))}
      </div>
    </div>
  );
}
