import type { Metadata } from 'next';
import Link from 'next/link';
import AuthLayout from '@/components/auth/AuthLayout';
import LoginForm from '@/components/auth/LoginForm';
import { buildPageMeta, PRIVATE_ROUTE_ROBOTS, SITE_BRAND_SHORT } from '@/lib/site';
import { readSafeRedirectParam } from '@/lib/signin';

export const metadata: Metadata = buildPageMeta({
  title: 'Sign in',
  description: `Sign in to your ${SITE_BRAND_SHORT} account to shop gadgets, track orders, and checkout faster.`,
  pathname: '/signin',
  robots: PRIVATE_ROUTE_ROBOTS,
});

type PageProps = {
  searchParams: Promise<{ redirect?: string; login?: string; email?: string }>;
};

export default async function SignInPage({ searchParams }: PageProps) {
  const sp = await searchParams;
  const redirectTo = readSafeRedirectParam(sp.redirect);
  const initialLogin = sp.login?.trim() || sp.email?.trim() || '';

  return (
    <AuthLayout
      eyebrow="Welcome back"
      title="Sign in to your account"
      subtitle="Enter your credentials to shop phones, laptops, and smart gadgets."
      footer={
        <p>
          Don&apos;t have an account?{' '}
          <Link
            href="/register"
            className="font-semibold text-headerBg hover:underline"
          >
            Create one
          </Link>
        </p>
      }
    >
      <LoginForm initialLogin={initialLogin} redirectTo={redirectTo} />
    </AuthLayout>
  );
}
