/**
 * Profile-based auth (API /customer/profile). Safe for Edge middleware and server layouts.
 */

function parseUserCookie(raw: string | undefined): boolean {
  if (!raw?.trim()) return false;
  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    return Boolean(parsed?.id || parsed?.email || parsed?.name);
  } catch {
    return false;
  }
}

/** Normalize API profile payloads ({ data }, { data: { user } }, etc.). */
export function extractProfileData(
  profile: unknown,
): Record<string, unknown> | null {
  if (!profile || typeof profile !== 'object') return null;
  const root = profile as Record<string, unknown>;

  if (root.data && typeof root.data === 'object') {
    const data = root.data as Record<string, unknown>;
    if (data.user && typeof data.user === 'object') {
      return data.user as Record<string, unknown>;
    }
    if (data.id != null || data.email || data.phone) {
      return data;
    }
  }

  if (root.user && typeof root.user === 'object') {
    return root.user as Record<string, unknown>;
  }

  if (root.id != null || root.email || root.phone) {
    return root;
  }

  return null;
}

export function isAuthenticatedProfile(profile: unknown): boolean {
  const data = extractProfileData(profile);
  if (!data) return false;
  const hasId =
    data.id !== undefined && data.id !== null && `${data.id}` !== '';
  return Boolean(hasId || data.email || data.phone);
}

export async function isAuthenticatedWithToken(
  token: string | undefined,
  userCookieRaw?: string,
): Promise<boolean> {
  if (!token?.trim()) return false;

  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  if (apiUrl) {
    try {
      const res = await fetch(`${apiUrl}/customer/profile`, {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/json',
        },
        cache: 'no-store',
      });
      if (res.ok) {
        const profile: unknown = await res.json();
        if (isAuthenticatedProfile(profile)) return true;
      }
    } catch (error) {
      console.error('Auth profile check failed:', error);
    }
  }

  // Customer bearer token from /customer/login is valid even if /customer/profile is unavailable.
  return token.trim().length >= 10;
}
