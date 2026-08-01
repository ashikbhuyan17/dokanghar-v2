import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { fetchCustomerProfile } from '@/lib/customer-profile';
import {
  extractProfileData,
  isAuthenticatedProfile,
  isAuthenticatedWithToken,
} from '@/lib/auth-profile';
import { buildSignInUrl } from '@/lib/signin';
import type { UserCookie } from '@/action/token';
import { AUTH_TOKEN_COOKIE, AUTH_USER_COOKIE } from '@/lib/auth-cookies';
import { isPartnerUser } from '@/lib/partner-utils';
import UserDashboardShell from '@/components/user/sidebar/UserDashboardShell';

/** Auth routes read cookies — must not be statically generated at build time. */
export const dynamic = 'force-dynamic';

function userFromCookieRaw(raw: string | undefined): UserCookie | null {
  if (!raw?.trim()) return null;
  try {
    const parsed = JSON.parse(raw) as UserCookie;
    if (parsed?.id || parsed?.email || parsed?.name) return parsed;
  } catch {
    /* ignore */
  }
  return null;
}

function userFromProfileData(data: Record<string, unknown>): UserCookie {
  const nestedProfile =
    data.profile && typeof data.profile === 'object'
      ? (data.profile as Record<string, unknown>)
      : null;

  const refCode =
    data.ref_code != null ? (data.ref_code as string | number) : null;

  return {
    id: Number(data.id ?? 0) || 0,
    name: String(data.name ?? ''),
    email: String(data.email ?? ''),
    phone:
      (typeof data.phone === 'string' && data.phone) ||
      (typeof nestedProfile?.phone === 'string' && nestedProfile.phone) ||
      null,
    profile_image:
      (typeof data.profile_image === 'string' && data.profile_image) ||
      (typeof data.image === 'string' && data.image) ||
      (typeof nestedProfile?.avatar === 'string' && nestedProfile.avatar) ||
      null,
    reward_point:
      data.reward_point != null
        ? (data.reward_point as string | number)
        : null,
    ref_code: refCode,
    isPartner: isPartnerUser(refCode),
  };
}

export default async function UserLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_TOKEN_COOKIE)?.value?.trim();
  const userCookieRaw = cookieStore.get(AUTH_USER_COOKIE)?.value;
  const authenticated = await isAuthenticatedWithToken(token, userCookieRaw);

  if (!authenticated) {
    const path = (await headers()).get('x-pathname') ?? '/account';
    redirect(buildSignInUrl(path));
  }

  let user: UserCookie | null = userFromCookieRaw(userCookieRaw);

  try {
    const profile = await fetchCustomerProfile();

    if (profile.success && profile.data?.user) {
      user = userFromProfileData(
        profile.data.user as unknown as Record<string, unknown>,
      );
    } else if (isAuthenticatedProfile(profile)) {
      const apiData = extractProfileData(profile);
      if (apiData) {
        user = userFromProfileData(apiData);
      }
    }
  } catch {
    /* keep cookie user */
  }

  if (!user) {
    redirect(buildSignInUrl((await headers()).get('x-pathname') ?? '/account'));
  }

  return (
    <UserDashboardShell user={user} isPartner={user.isPartner ?? false}>
      {children}
    </UserDashboardShell>
  );
}
