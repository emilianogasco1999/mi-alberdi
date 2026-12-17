'use client';

import { useState, type ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';
import { MandatoryPasswordChangeDialog } from '@/features/auth/presentation/components/MandatoryPasswordChangeDialog';

export function AppProviders({ children }: { children: ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000,
            refetchOnWindowFocus: false,
          },
        },
      }),
  );

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <MandatoryPasswordChangeDialog />
      <Toaster richColors closeButton position="top-right" />
    </QueryClientProvider>
  );
}
