import type { Metadata } from 'next';
import { PerfilPage } from '@/features/perfil/presentation/pages/PerfilPage';

export const metadata: Metadata = {
  title: 'Mi Perfil | Mi Alberdi',
  description: 'Visualizá y actualizá tus datos personales en Mi Alberdi',
};

export default function Page() {
  return <PerfilPage />;
}
