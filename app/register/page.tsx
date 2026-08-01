import type { Metadata } from 'next';
import Link from 'next/link';
import AuthLayout from '@/components/auth/AuthLayout';
import RegisterForm from '@/components/auth/RegisterForm';
import { buildPageMeta, PRIVATE_ROUTE_ROBOTS, SITE_BRAND_SHORT } from '@/lib/site';

export const metadata: Metadata = buildPageMeta({
  title: 'Create account',
  description: `Create your ${SITE_BRAND_SHORT} account to shop phones, laptops, and gadgets with EMI and warranty.`,
  pathname: '/register',
  robots: PRIVATE_ROUTE_ROBOTS,
});

export default function RegisterPage() {
  return (
    <AuthLayout
      eyebrow="Get started"
      title="Create your account"
      subtitle="Create an account to shop gadgets, track orders, and checkout with EMI."
      footer={
        <p>
          Already have an account?{' '}
          <Link
            href="/signin"
            className="font-semibold text-headerBg hover:underline"
          >
            Sign in
          </Link>
        </p>
      }
    >
      <RegisterForm />
    </AuthLayout>
  );
}
