/** Build `/signin?redirect=...` for post-login return navigation. */
export function buildSignInUrl(returnPath: string): string {
  const path =
    returnPath.startsWith('/') && !returnPath.startsWith('//')
      ? returnPath
      : '/';
  return `/signin?redirect=${encodeURIComponent(path)}`;
}

export function readSafeRedirectParam(
  value: string | null | undefined,
): string | null {
  if (!value?.trim()) return null;
  const decoded = value.trim();
  if (!decoded.startsWith('/') || decoded.startsWith('//')) return null;
  if (decoded === '/signin' || decoded === '/login') return null;
  return decoded;
}

export function isAuthEntryPath(pathname: string): boolean {
  return pathname === '/signin' || pathname === '/login';
}
