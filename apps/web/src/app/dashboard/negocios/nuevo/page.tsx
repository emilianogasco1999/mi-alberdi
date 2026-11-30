import type { Metadata } from 'next';
import { NegocioFormPage } from '@/features/dashboard/presentation/pages/NegocioFormPage';

export const metadata: Metadata = {
  title: 'Agregar negocio | Mi Alberdi',
};

export default function Page() {
  return <NegocioFormPage />;
}
