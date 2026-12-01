import { AuthShell } from '../components/AuthShell';
import { RegisterForm } from '../components/RegisterForm';

export function RegisterPage() {
  return (
    <AuthShell
      activeTab="registro"
      title="Creá tu cuenta"
      subtitle="Sumate a Mi Alberdi y descubrí los negocios de tu barrio."
    >
      <RegisterForm />
    </AuthShell>
  );
}
