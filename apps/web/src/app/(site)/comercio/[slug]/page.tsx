import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { FichaComercio } from '@/features/comercio/presentation/components/ficha-comercio';
import { getFichaComercio } from '@/features/comercio/presentation/server/get-ficha-comercio';

interface PageProps {
  params: Promise<{ slug: string }>;
}

const DESCRIPCION_MAX = 160;

const truncar = (texto: string): string =>
  texto.length > DESCRIPCION_MAX ? `${texto.slice(0, DESCRIPCION_MAX - 1).trimEnd()}…` : texto;

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const ficha = await getFichaComercio(slug);

  if (!ficha) {
    return { title: 'Comercio no encontrado | Mi Alberdi', robots: { index: false } };
  }

  const title = `${ficha.nombreComercial} | Mi Alberdi`;
  const description = truncar(
    ficha.descripcion ??
      ficha.eslogan ??
      `${ficha.rubroPrincipal.nombre} en Juan Bautista Alberdi, Tucumán.`,
  );
  const imagen = ficha.bannerUrl ?? ficha.logoUrl;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: 'website',
      images: imagen ? [{ url: imagen }] : undefined,
    },
  };
}

export default async function Page({ params }: PageProps) {
  const { slug } = await params;
  const ficha = await getFichaComercio(slug);

  if (!ficha) notFound();

  return <FichaComercio ficha={ficha} />;
}
