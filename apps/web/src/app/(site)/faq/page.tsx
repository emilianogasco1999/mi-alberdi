import { redirect } from 'next/navigation';

export default function FaqRedirectPage() {
  redirect('/quienes-somos#preguntas-frecuentes');
}
