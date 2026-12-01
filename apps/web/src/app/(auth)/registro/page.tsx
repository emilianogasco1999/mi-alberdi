import type { Metadata } from 'next';
import { RegisterPage } from '@/features/auth/presentation/pages/RegisterPage';

export const metadata: Metadata = {
  title: 'Crear cuenta | Mi Alberdi',
  description: 'Creá tu cuenta de vecino en Mi Alberdi y descubrí los negocios de tu barrio',
};

export default function Page() {
  return <RegisterPage />;
}
