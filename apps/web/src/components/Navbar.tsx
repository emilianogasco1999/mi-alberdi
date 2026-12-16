'use client';

import Link from 'next/link';
import { Store } from 'lucide-react';
import { ROUTES } from '@/core/config/routes';
import { useAuthStore } from '@/core/store/auth.store';
import { Button } from '@/components/ui/button';
import { PendingLink } from '@/components/ui/pending-link';
import { UserMenu } from '@/components/UserMenu';
import { useLogoutMutation } from '@/features/auth/presentation/mutations/useLogoutMutation';
import Image from 'next/image';
import logoNav from '@/app/assets/Logo-Horizontal-MiAlberdi.svg';

export function Navbar() {
  const user = useAuthStore((state) => state.user);
  const { mutate: logout, isPending } = useLogoutMutation();

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href={ROUTES.home} className="flex items-center gap-2">
          <Image
            src={logoNav}
            alt="Mi Alberdi"
            width={190}
            height={47}
            className="h-auto w-[130px] sm:w-[190px]"
          />
        </Link>

        <div className="flex items-center gap-3">
          {user ? (
            <div className="flex items-center gap-2 sm:gap-3">
              {/* Un vecino pasa a comerciante al publicar su primer negocio */}
              {user.rol === 'vecino' && (
                <Button asChild size="sm">
                  <PendingLink
                    href={ROUTES.negocioNuevo}
                    icon={<Store className="h-3.5 w-3.5" aria-hidden="true" />}
                  >
                    <span className="hidden sm:inline">Publicar mi negocio</span>
                    <span className="sm:hidden">Publicar</span>
                  </PendingLink>
                </Button>
              )}

              <UserMenu user={user} onLogout={() => logout()} isLoggingOut={isPending} />
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Button asChild variant="outline" size="sm" className="hidden sm:inline-flex">
                <PendingLink href={ROUTES.login}>Ingresar</PendingLink>
              </Button>
              <Button asChild size="sm">
                <PendingLink
                  href={ROUTES.registroConReturnUrl(ROUTES.negocioNuevo)}
                  icon={<Store className="h-3.5 w-3.5" aria-hidden="true" />}
                >
                  <span>Sumar mi negocio</span>
                </PendingLink>
              </Button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

