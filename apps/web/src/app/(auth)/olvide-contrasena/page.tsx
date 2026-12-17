import type { Metadata } from 'next';
import { ForgotPasswordPage } from '@/features/auth/presentation/pages/ForgotPasswordPage';

export const metadata: Metadata = {
  title: 'Olvidé mi contraseña | Mi Alberdi',
  description: 'Solicitá un enlace para restablecer tu contraseña en Mi Alberdi',
};

export default function Page() {
  return <ForgotPasswordPage />;
}
