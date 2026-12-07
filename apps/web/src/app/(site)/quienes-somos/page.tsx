import type { Metadata } from 'next';
import { QuienesSomosPage } from '@/features/institucional/presentation/pages/QuienesSomosPage';

export const metadata: Metadata = {
  title: 'Quiénes somos y preguntas frecuentes | Mi Alberdi',
  description:
    'Conocé la historia de Mi Alberdi, nuestros pilares y las respuestas a las preguntas frecuentes de vecinos y comerciantes de Juan Bautista Alberdi.',
};

export default function Page() {
  return <QuienesSomosPage />;
}
