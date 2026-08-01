import { cookies } from 'next/headers';
import type { UserCookie } from '@/action/token';
import { AUTH_TOKEN_COOKIE, AUTH_USER_COOKIE } from '@/lib/auth-cookies';
import { extractProfileData, isAuthenticatedProfile, isAuthenticatedWithToken } from '@/lib/auth-profile';

function userFromProfileData(data: Record<string, unknown>): UserCookie {
  const nestedProfile =
    data.profile && typeof data.profile === 'object'
      ? (data.profile as Record<string, unknown>)
      : null;

  const profileImage =
    (typeof data.profile_image === 'string' && data.profile_image) ||
    (typeof data.image === 'string' && data.image) ||
    (typeof nestedProfile?.avatar === 'string' && nestedProfile.avatar) ||
    null;

  const phone =
    (typeof data.phone === 'string' && data.phone) ||
    (typeof nestedProfile?.phone === 'string' && nestedProfile.phone) ||
    null;

  return {
    id: Number(data.id ?? 0) || 0,
    name: String(data.name ?? ''),
    email: String(data.email ?? ''),
    phone,
    profile_image: profileImage,
  };
}

function userFromCookieRaw(raw: string): UserCookie | null {
  try {
    const parsed = JSON.parse(raw) as UserCookie;
    if (parsed?.id || parsed?.email || parsed?.name) {
      return parsed;
    }
  } catch {
    /* ignore */
  }
  return null;
}

/**
 * Resolves the header/nav session user from login cookies, with optional
 * profile API enrichment when available.
 */
export async function getLayoutSessionUser(): Promise<UserCookie | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_TOKEN_COOKIE)?.value?.trim();
  const userCookieRaw = cookieStore.get(AUTH_USER_COOKIE)?.value;

  if (!token) {
    return null;
  }

  const authenticated = await isAuthenticatedWithToken(token, userCookieRaw);
  if (!authenticated) {
    return null;
  }

  const cookieUser = userCookieRaw ? userFromCookieRaw(userCookieRaw) : null;
  if (cookieUser) {
    return cookieUser;
  }

  try {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL;
    if (!apiUrl) return null;

    const res = await fetch(`${apiUrl}/customer/profile`, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json',
      },
      cache: 'no-store',
    });
    if (!res.ok) return null;

    const profile: unknown = await res.json();
    if (!isAuthenticatedProfile(profile)) return null;

    const apiData = extractProfileData(profile);
    return apiData ? userFromProfileData(apiData) : null;
  } catch {
    return null;
  }
}
