import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { AUTH_TOKEN_COOKIE, AUTH_USER_COOKIE } from '@/lib/auth-cookies';
import { isAuthenticatedWithToken } from '@/lib/auth-profile';
import { buildSignInUrl } from '@/lib/signin';

export default async function CheckoutLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_TOKEN_COOKIE)?.value?.trim();
  const userCookie = cookieStore.get(AUTH_USER_COOKIE)?.value;
  const authenticated = await isAuthenticatedWithToken(token, userCookie);

  if (!authenticated) {
    const path = (await headers()).get('x-pathname') ?? '/checkout';
    redirect(buildSignInUrl(path));
  }

  return <>{children}</>;
}
