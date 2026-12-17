import type { Metadata } from 'next';
import { VerifyEmailPage } from '@/features/auth/presentation/pages/VerifyEmailPage';

export const metadata: Metadata = {
  title: 'Verificar correo | Mi Alberdi',
  description: 'Completá la verificación de tu correo electrónico para activar tu cuenta en Mi Alberdi',
};

interface PageProps {
  searchParams: Promise<{
    estado?: string;
    email?: string;
    error?: string;
    returnUrl?: string;
  }>;
}

export default async function Page({ searchParams }: PageProps) {
  const { estado, email, error, returnUrl } = await searchParams;
  return <VerifyEmailPage estado={estado} email={email} error={error} returnUrl={returnUrl} />;
}
