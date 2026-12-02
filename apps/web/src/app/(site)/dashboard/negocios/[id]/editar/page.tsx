import type { Metadata } from 'next';
import { NegocioFormPage } from '@/features/dashboard/presentation/pages/NegocioFormPage';

export const metadata: Metadata = {
  title: 'Editar negocio | Mi Alberdi',
};

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <NegocioFormPage negocioId={id} />;
}
