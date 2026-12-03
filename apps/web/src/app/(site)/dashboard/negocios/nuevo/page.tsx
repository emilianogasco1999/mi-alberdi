import type { Metadata } from 'next';
import { NegocioFormPage } from '@/features/dashboard/presentation/pages/NegocioFormPage';

export const metadata: Metadata = {
  title: 'Agregar negocio | Mi Alberdi',
};

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ propietarioId?: string }>;
}) {
  const { propietarioId } = await searchParams;
  return <NegocioFormPage initialPropietarioId={propietarioId} />;
}
