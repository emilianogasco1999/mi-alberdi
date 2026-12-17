import type { Metadata } from 'next';
import { ResetPasswordPage } from '@/features/auth/presentation/pages/ResetPasswordPage';

export const metadata: Metadata = {
  title: 'Restablecer contraseña | Mi Alberdi',
  description: 'Elegí una nueva contraseña para tu cuenta en Mi Alberdi',
};

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ token?: string; error?: string }>;
}) {
  const { token, error } = await searchParams;
  return <ResetPasswordPage token={token} error={error} />;
}
