import { NOSOTROS_HERO } from '../../domain/constants/institucional.content';

interface NosotrosHeroProps {
  eyebrow?: string;
  titulo?: string;
  bajada?: string;
}

export function NosotrosHero({
  eyebrow = NOSOTROS_HERO.eyebrow,
  titulo = NOSOTROS_HERO.titulo,
  bajada = NOSOTROS_HERO.bajada,
}: NosotrosHeroProps) {
  return (
    <header className="mx-auto flex max-w-4xl flex-col items-center gap-2 text-center">
      <p className="text-sm font-semibold leading-[1.2] text-primary">{eyebrow}</p>
      <h1 className="font-display text-4xl font-bold leading-[1.2] text-ink sm:text-5xl">
        {titulo}
      </h1>
      <p className="mt-1 max-w-2xl text-base leading-[1.4] text-muted sm:text-lg">{bajada}</p>
    </header>
  );
}
