import type { Metadata } from 'next';
import AccountTabs from '@/components/user/account/AccountTabs';
import { fetchCustomerProfile } from '@/lib/customer-profile';
import { buildPageMeta, PRIVATE_ROUTE_ROBOTS } from '@/lib/site';

export const metadata: Metadata = buildPageMeta({
  title: 'My account',
  description: 'Manage your Livewire profile, contact details, and password.',
  pathname: '/user/account',
  robots: PRIVATE_ROUTE_ROBOTS,
});

export default async function AccountPage() {
  const profile = await fetchCustomerProfile();
  const user = profile?.data?.user ?? null;

  return (
    <div className="space-y-4 py-3 sm:space-y-5 md:px-4 md:py-6 lg:px-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900 sm:text-2xl lg:text-3xl">
          My account
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Manage your profile, contact details, and password.
        </p>
      </div>
      <AccountTabs user={user} />
    </div>
  );
}
