import { PLANES_HERO } from '../../domain/constants/planes.content';

export function PlanesHero() {
  return (
    <header className="mx-auto flex max-w-4xl flex-col items-center gap-2 text-center">
      <p className="text-sm font-semibold leading-[1.2] text-primary">{PLANES_HERO.eyebrow}</p>
      <h1 className="font-display text-4xl font-bold leading-[1.1] tracking-tight text-ink sm:text-5xl lg:text-[66px]">
        {PLANES_HERO.titulo}
      </h1>
      <p className="mt-1 max-w-2xl text-base leading-[1.45] text-muted sm:text-lg">
        {PLANES_HERO.bajada}
      </p>
    </header>
  );
}
