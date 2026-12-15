'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  ChevronDown,
  LayoutDashboard,
  Loader2,
  LogOut,
  ShieldCheck,
  User as UserIcon,
} from 'lucide-react';
import type { AuthUserDTO } from '@mi-alberdi/shared';
import { cn } from '@/lib/utils';

interface UserMenuProps {
  user: AuthUserDTO;
  onLogout: () => void;
  isLoggingOut?: boolean;
}

function getInitials(user: AuthUserDTO): string {
  const nombre = user.nombre?.trim() ?? '';
  const apellido = user.apellido?.trim() ?? '';

  if (nombre && apellido) {
    return `${nombre[0]}${apellido[0]}`.toUpperCase();
  }

  const words = nombre.split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }
  if (nombre.length >= 2) {
    return nombre.slice(0, 2).toUpperCase();
  }
  if (nombre.length === 1) {
    return nombre.toUpperCase();
  }

  return user.email.slice(0, 2).toUpperCase();
}

function getFullName(user: AuthUserDTO): string {
  const fullName = `${user.nombre ?? ''} ${user.apellido ?? ''}`.trim();
  return fullName || user.email;
}

export function UserMenu({ user, onLogout, isLoggingOut = false }: UserMenuProps) {
  const [isOpen, setIsOpen] = React.useState(false);
  const [avatarFailed, setAvatarFailed] = React.useState(false);

  const containerRef = React.useRef<HTMLDivElement>(null);
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const menuRef = React.useRef<HTMLDivElement>(null);

  const triggerId = React.useId();
  const menuId = React.useId();

  const displayName = user.nombre?.trim() || user.email;
  const fullName = getFullName(user);
  const initials = getInitials(user);
  const showAvatarImage = Boolean(user.avatarUrl) && !avatarFailed;

  React.useEffect(() => {
    setAvatarFailed(false);
  }, [user.avatarUrl]);

  React.useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleFocusIn = (event: FocusEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('focusin', handleFocusIn);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('focusin', handleFocusIn);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const getMenuItems = () => {
    if (!menuRef.current) return [];
    return Array.from(menuRef.current.querySelectorAll<HTMLElement>('[role="menuitem"]'));
  };

  const handleTriggerKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setIsOpen(true);
      requestAnimationFrame(() => {
        getMenuItems()[0]?.focus();
      });
    }
  };

  const handleMenuKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const items = getMenuItems();
    if (items.length === 0) return;

    const currentIndex = items.indexOf(document.activeElement as HTMLElement);
    let nextIndex = -1;

    if (event.key === 'ArrowDown') {
      nextIndex = currentIndex < 0 ? 0 : (currentIndex + 1) % items.length;
    } else if (event.key === 'ArrowUp') {
      nextIndex = currentIndex <= 0 ? items.length - 1 : currentIndex - 1;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = items.length - 1;
    }

    if (nextIndex >= 0) {
      event.preventDefault();
      items[nextIndex]?.focus();
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={triggerRef}
        id={triggerId}
        type="button"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-controls={menuId}
        onClick={() => setIsOpen((prev) => !prev)}
        onKeyDown={handleTriggerKeyDown}
        className={cn(
          'inline-flex items-center gap-2.5 rounded-full border border-hairline bg-white p-1 pr-3 text-sm font-medium text-ink transition-colors hover:bg-surface-faint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2',
          isOpen && 'border-outline bg-surface-faint',
        )}
      >
        <span className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary text-xs font-semibold text-white">
          {showAvatarImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={user.avatarUrl ?? ''}
              alt={fullName}
              className="h-full w-full object-cover"
              onError={() => setAvatarFailed(true)}
            />
          ) : (
            <span aria-hidden="true">{initials}</span>
          )}
        </span>

        <span className="max-w-[110px] truncate text-sm font-medium text-ink sm:max-w-[160px]">
          {displayName}
        </span>

        <ChevronDown
          className={cn(
            'h-4 w-4 shrink-0 text-muted transition-transform duration-150',
            isOpen && 'rotate-180',
          )}
          aria-hidden="true"
        />
      </button>

      {isOpen && (
        <div
          ref={menuRef}
          id={menuId}
          role="menu"
          aria-labelledby={triggerId}
          onKeyDown={handleMenuKeyDown}
          className="absolute right-0 z-50 mt-2 w-64 origin-top-right rounded-card border border-hairline bg-white"
        >
          <div className="border-b border-hairline px-4 py-3">
            <div className="flex items-center gap-2">
              <p className="truncate text-sm font-semibold text-ink">{fullName}</p>
              {user.rol === 'admin' && (
                <span className="inline-flex shrink-0 items-center gap-0.5 rounded-chip bg-cream px-1.5 py-0.5 text-[11px] font-semibold text-primary">
                  <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                  Admin
                </span>
              )}
            </div>
            <p className="mt-0.5 truncate text-xs font-medium text-muted">{user.email}</p>
          </div>

          <div className="p-1.5">
            <Link
              href="/perfil"
              role="menuitem"
              onClick={() => setIsOpen(false)}
              className="flex w-full items-center gap-2.5 rounded-[8px] px-3 py-2 text-sm font-medium text-ink-soft transition-colors hover:bg-surface-soft hover:text-ink focus-visible:bg-surface-soft focus-visible:outline-none"
            >
              <UserIcon className="h-4 w-4 text-muted" aria-hidden="true" />
              Mi perfil
            </Link>

            {user.rol !== 'vecino' && (
              <Link
                href="/dashboard"
                role="menuitem"
                onClick={() => setIsOpen(false)}
                className="flex w-full items-center gap-2.5 rounded-[8px] px-3 py-2 text-sm font-medium text-ink-soft transition-colors hover:bg-surface-soft hover:text-ink focus-visible:bg-surface-soft focus-visible:outline-none"
              >
                <LayoutDashboard className="h-4 w-4 text-muted" aria-hidden="true" />
                Panel de control
              </Link>
            )}

            <button
              type="button"
              role="menuitem"
              disabled={isLoggingOut}
              onClick={() => {
                setIsOpen(false);
                onLogout();
              }}
              className="flex w-full items-center gap-2.5 rounded-[8px] px-3 py-2 text-left text-sm font-medium text-ink-soft transition-colors hover:bg-red-50 hover:text-red-700 focus-visible:bg-red-50 focus-visible:text-red-700 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50"
            >
              {isLoggingOut ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <LogOut className="h-4 w-4" aria-hidden="true" />
              )}
              Cerrar sesión
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
