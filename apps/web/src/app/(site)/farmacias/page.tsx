import type { Metadata } from 'next';
import { FarmaciasTurnoPage } from '@/features/farmacias-turno/presentation/pages/farmacias-turno-page';

export const metadata: Metadata = {
  title: 'Farmacias de turno | Mi Alberdi',
  description:
    'Consultá las farmacias de turno en Juan Bautista Alberdi para hoy y los próximos días, con dirección y teléfono directo.',
};

export default function FarmaciasPage() {
  return <FarmaciasTurnoPage />;
}
