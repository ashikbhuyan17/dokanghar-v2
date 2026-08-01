'use server';

import { cookies } from 'next/headers';
import { clearAuth } from '@/action/token';
import {
  AUTH_LOGIN_COOKIE,
  AUTH_USER_COOKIE,
} from '@/lib/auth-cookies';
import { customerLogout } from '@/lib/customer-auth';
import type { UserCookie } from '@/action/token';

function resolveLogoutLogin(
  loginCookie: string | undefined,
  userCookieRaw: string | undefined,
): string {
  if (loginCookie?.trim()) return loginCookie.trim();
  if (!userCookieRaw?.trim()) return '';
  try {
    const user = JSON.parse(userCookieRaw) as UserCookie;
    return user.email?.trim() || user.phone?.trim() || '';
  } catch {
    return '';
  }
}

export async function signOutCustomer(): Promise<void> {
  const cookiesStore = await cookies();
  const login = resolveLogoutLogin(
    cookiesStore.get(AUTH_LOGIN_COOKIE)?.value,
    cookiesStore.get(AUTH_USER_COOKIE)?.value,
  );

  if (login) {
    try {
      await customerLogout(login, '');
    } catch {
      // Local sign-out still proceeds if API fails.
    }
  }

  await clearAuth();
}
