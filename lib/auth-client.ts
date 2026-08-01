'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import type { UserCookie } from '@/action/token';
import { AUTH_USER_COOKIE } from '@/lib/auth-cookies';

/** Read the display user cookie in the browser (non-httpOnly). */
export function getClientSessionUser(): UserCookie | null {
  if (typeof document === 'undefined') return null;

  const prefix = `${AUTH_USER_COOKIE}=`;
  const entry = document.cookie
    .split('; ')
    .find((row) => row.startsWith(prefix));
  if (!entry) return null;

  try {
    const raw = decodeURIComponent(entry.slice(prefix.length));
    const parsed = JSON.parse(raw) as UserCookie;
    if (parsed?.id || parsed?.email || parsed?.name) {
      return parsed;
    }
  } catch {
    return null;
  }

  return null;
}

export function isClientLoggedIn(): boolean {
  return getClientSessionUser() !== null;
}

/** Reactive login state for client UI toggles (wishlist, etc.). */
export function useClientLoggedIn(): boolean {
  const pathname = usePathname();
  const [loggedIn, setLoggedIn] = useState(false);

  useEffect(() => {
    setLoggedIn(isClientLoggedIn());
  }, [pathname]);

  return loggedIn;
}
