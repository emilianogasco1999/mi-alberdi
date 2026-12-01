import Link from 'next/link';
import { SearchX } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function ComercioNoEncontrado() {
  return (
    <main className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center gap-4 px-6 py-16 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-cream text-primary">
        <SearchX className="h-7 w-7" aria-hidden="true" />
      </span>
      <span className="rounded-chip bg-cream px-2.5 py-1.5 text-[11px] font-semibold text-primary">
        Error 404
      </span>
      <h1 className="font-display text-4xl font-semibold uppercase tracking-wide text-primary">
        Comercio no encontrado
      </h1>
      <p className="text-muted">
        El comercio u oficio que buscás no existe o ya no está disponible.
      </p>
      <Button asChild size="lg">
        <Link href="/">Volver al inicio</Link>
      </Button>
    </main>
  );
}
