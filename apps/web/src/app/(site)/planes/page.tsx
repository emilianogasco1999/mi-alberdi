import type { Metadata } from 'next';
import { Suspense } from 'react';
import { PlanesSkeleton } from '@/components/ui/skeleton';
import { PlanesPage } from '@/features/membresias/presentation/pages/PlanesPage';

export const metadata: Metadata = {
  title: 'Planes y Precios | Mi Alberdi',
  description: 'Conocé los planes de suscripción para comercios y oficios en Juan Bautista Alberdi',
};

export default function Page() {
  return (
    <Suspense fallback={<PlanesSkeleton />}>
      <PlanesPage />
    </Suspense>
  );
}
