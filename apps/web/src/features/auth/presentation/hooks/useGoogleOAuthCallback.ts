'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { useAuthStore } from '@/core/store/auth.store';
import { resolvePostLoginRoute } from '../../domain/services/post-login-route';
import { AuthRepositoryImpl } from '../../infrastructure/repositories/auth.repository.impl';

interface UseGoogleOAuthCallbackOptions {
  oauthProvider?: string | null;
  returnUrl?: string | null;
}

/**
 * Completa la hidratación de sesión y redirección por rol cuando el usuario
 * regresa del flujo OAuth de Google (`/login?oauth=google`).
 */
export function useGoogleOAuthCallback({
  oauthProvider,
  returnUrl,
}: UseGoogleOAuthCallbackOptions) {
  const router = useRouter();
  const setSession = useAuthStore((state) => state.setSession);
  const completedRef = useRef(false);
  const [isCompletingOAuth, setIsCompletingOAuth] = useState(oauthProvider === 'google');
  const [oauthCallbackError, setOauthCallbackError] = useState<string | null>(null);

  useEffect(() => {
    if (oauthProvider !== 'google' || completedRef.current) return;

    let cancelled = false;
    const authRepository = new AuthRepositoryImpl();

    authRepository
      .getMe()
      .then((userEntity) => {
        if (cancelled || completedRef.current) return;
        completedRef.current = true;

        const user = userEntity.toDTO();
        setSession(user);
        toast.success(`¡Bienvenido a Mi Alberdi, ${userEntity.nombreCompleto}!`);
        router.replace(resolvePostLoginRoute(user.rol, returnUrl));
      })
      .catch(() => {
        if (cancelled || completedRef.current) return;
        setOauthCallbackError(
          'No pudimos validar tu sesión con Google. Intentá ingresar nuevamente.',
        );
        setIsCompletingOAuth(false);
      });

    return () => {
      cancelled = true;
    };
  }, [oauthProvider, returnUrl, router, setSession]);

  return {
    isCompletingOAuth,
    oauthCallbackError,
  };
}
