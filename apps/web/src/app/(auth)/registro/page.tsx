import type { Metadata } from 'next';
import { RegisterPage } from '@/features/auth/presentation/pages/RegisterPage';

export const metadata: Metadata = {
  title: 'Crear cuenta | Mi Alberdi',
  description: 'Creá tu cuenta de vecino en Mi Alberdi y descubrí los negocios de tu barrio',
};

interface PageProps {
  searchParams: Promise<{ returnUrl?: string; error?: string }>;
}

export default async function Page({ searchParams }: PageProps) {
  const { returnUrl, error } = await searchParams;
  return <RegisterPage returnUrl={returnUrl} oauthError={error} />;
}
