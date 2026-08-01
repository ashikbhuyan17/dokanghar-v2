import type { NextResponse } from 'next/server';

/** Auth cookie names — unique to Livewire to avoid clashes on localhost. */
export const AUTH_TOKEN_COOKIE = 'livewiretoken';
export const AUTH_USER_COOKIE = 'livewireuser';
export const AUTH_LOGIN_COOKIE = 'livewirelogin';

/** Old generic cookie names cleared on sign-in / sign-out. */
export const LEGACY_AUTH_TOKEN_COOKIE = 'token';
export const LEGACY_AUTH_USER_COOKIE = 'user';

const AUTH_COOKIE_EXPIRE = {
  path: '/',
  maxAge: 0,
  sameSite: 'lax' as const,
  secure: process.env.NODE_ENV === 'production',
};

function expireCookie(
  response: NextResponse,
  name: string,
  httpOnly: boolean,
) {
  response.cookies.set(name, '', {
    ...AUTH_COOKIE_EXPIRE,
    httpOnly,
  });
}

/** Clear auth cookies on a middleware/route response. */
export function clearAuthCookiesOnResponse(response: NextResponse): NextResponse {
  expireCookie(response, AUTH_TOKEN_COOKIE, true);
  expireCookie(response, AUTH_USER_COOKIE, false);
  expireCookie(response, AUTH_LOGIN_COOKIE, true);
  expireCookie(response, LEGACY_AUTH_TOKEN_COOKIE, true);
  expireCookie(response, LEGACY_AUTH_USER_COOKIE, false);
  return response;
}
