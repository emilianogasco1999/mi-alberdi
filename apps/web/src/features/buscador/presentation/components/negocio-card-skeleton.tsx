/** Loading placeholder with the same anatomy as `NegocioCard`, to avoid layout shift. */
export function NegocioCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex flex-col overflow-hidden rounded-card border border-hairline bg-white motion-safe:animate-pulse"
    >
      <div className="h-36 bg-hairline" />
      <div className="space-y-2.5 p-4 pt-0">
        <div className="-mt-6 h-12 w-12 rounded-lg border border-hairline bg-surface-soft" />
        <div className="h-4 w-3/4 rounded-chip bg-surface-soft" />
        <div className="h-3 w-1/2 rounded-chip bg-surface-soft" />
        <div className="flex gap-1.5 border-t border-surface-soft pt-2.5">
          <div className="h-6 w-20 rounded-chip bg-surface-soft" />
          <div className="h-6 w-16 rounded-chip bg-surface-soft" />
        </div>
        <div className="h-9 w-full rounded-chip bg-surface-soft" />
      </div>
    </div>
  );
}
