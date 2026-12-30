'use client';

import { useEffect } from 'react';
import { Oswald, Poppins } from 'next/font/google';
import { ERROR_SUPPORT_EMAIL } from '@/components/errors/error-catalog';
import { ErrorPageTemplate } from '@/components/errors/ErrorPageTemplate';
import './globals.css';

const oswald = Oswald({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-oswald',
  display: 'swap',
});

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-poppins',
  display: 'swap',
});

interface GlobalErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function GlobalError({ error, reset }: GlobalErrorProps) {
  useEffect(() => {
    console.error('Error global no controlado:', error);
  }, [error]);

  const contextTitle = error.digest
    ? `Código de referencia: #${error.digest}`
    : 'Código de referencia: #ERR-500-ALB';

  return (
    <html lang="es" className={`${oswald.variable} ${poppins.variable}`}>
      <body className="flex min-h-screen flex-col bg-surface-faint font-sans text-ink antialiased">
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
      </body>
    </html>
  );
}
