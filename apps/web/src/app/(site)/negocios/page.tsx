import type { Metadata } from 'next';
import { NegociosPage } from '@/features/buscador/presentation/pages/negocios-page';

export const metadata: Metadata = {
  title: 'Negocios y Oficios en Alberdi | Mi Alberdi',
  description:
    'Explorá todos los comercios, emprendimientos, oficios y profesionales de Juan Bautista Alberdi. Filtrá por rubro y encontrá lo que necesitás.',
};

export default function Page() {
  return <NegociosPage />;
}
