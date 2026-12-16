import { AuthShell } from '../components/AuthShell';
import { ForgotPasswordForm } from '../components/ForgotPasswordForm';

export function ForgotPasswordPage() {
  return (
    <AuthShell
      title="¿Olvidaste tu contraseña?"
      subtitle="Ingresá tu correo electrónico y te enviaremos un enlace para elegir una nueva"
    >
      <ForgotPasswordForm />
    </AuthShell>
  );
}
