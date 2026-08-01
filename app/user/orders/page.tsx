import type { Metadata } from 'next';
import { fetchOrderStatuses } from '@/lib/fetcher';
import { fetchCustomerOrders } from '@/lib/customer-orders';
import { buildPageMeta, PRIVATE_ROUTE_ROBOTS, SITE_BRAND_SHORT } from '@/lib/site';
import { parseOrdersSearchParams, buildOrdersHref } from '@/lib/order-utils';
import OrdersCartClearEffect from '@/components/user/orders/OrdersCartClearEffect';
import OrdersFilters from '@/components/user/orders/OrdersFilters';
import OrdersList from '@/components/user/orders/OrdersList';
import Pagination from '@/components/common/Pagination';
import EmptyOrdersState from '@/components/user/orders/EmptyOrdersState';

export const metadata: Metadata = buildPageMeta({
  title: 'My orders',
  description: `View and track your ${SITE_BRAND_SHORT} orders, order history, and delivery status.`,
  pathname: '/user/orders',
  robots: PRIVATE_ROUTE_ROBOTS,
});

type PageProps = {
  searchParams: Promise<{
    keyword?: string;
    filter?: string;
    page?: string;
  }>;
};

export default async function UserOrdersPage({ searchParams }: PageProps) {
  const sp = await searchParams;
  const { keyword, filter, page } = parseOrdersSearchParams(sp);

  const [statusRes, ordersRes] = await Promise.all([
    fetchOrderStatuses(),
    fetchCustomerOrders({ filter, keyword, page }),
  ]);

  const statuses = Array.isArray(statusRes.data) ? statusRes.data : [];
  const orders = ordersRes.orders;
  const { currentPage, lastPage, total } = ordersRes.pagination;

  const isPristine = !keyword && filter === 'all';
  if (isPristine && orders.length === 0) {
    return <EmptyOrdersState />;
  }

  return (
    <section className="py-3 md:px-4 md:py-6 lg:px-6">
      <OrdersCartClearEffect />

      <header className="mb-4">
        <h1 className="text-xl font-bold text-slate-900">My Orders</h1>
        <p className="text-sm text-slate-500">Track your order history</p>
      </header>

      <OrdersFilters statuses={statuses} />

      <OrdersList orders={orders} total={total} />

      <Pagination
        currentPage={currentPage}
        lastPage={lastPage}
        ariaLabel="Orders pagination"
        getPageHref={(page) => buildOrdersHref({ keyword, filter, page })}
      />
    </section>
  );
}
