'use client';

import { useEffect } from 'react';
import { ERROR_SUPPORT_EMAIL } from '@/components/errors/error-catalog';
import { ErrorPageTemplate } from '@/components/errors/ErrorPageTemplate';

interface ErrorBoundaryProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function SiteError({ error, reset }: ErrorBoundaryProps) {
  useEffect(() => {
    console.error('Error no controlado en la aplicación:', error);
  }, [error]);

  const contextTitle = error.digest
    ? `Código de referencia: #${error.digest}`
    : 'Código de referencia: #ERR-500-ALB';

  return (
    <ErrorPageTemplate
      code={500}
      context={{
        title: contextTitle,
        subtitle: `Si el problema persiste, escribinos a ${ERROR_SUPPORT_EMAIL}`,
      }}
      primaryAction={{
        label: 'Reintentar',
        onClick: reset,
      }}
    />
  );
}
