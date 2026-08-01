import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import OrderDetailsView from '@/components/user/orders/OrderDetailsView';
import { fetchCustomerOrderDetails } from '@/lib/customer-orders';
import { buildPageMeta, PRIVATE_ROUTE_ROBOTS, SITE_BRAND_SHORT } from '@/lib/site';

type Props = {
  params: Promise<{ invoiceId: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { invoiceId } = await params;
  const id = decodeURIComponent(invoiceId);
  return buildPageMeta({
    title: `Order ${id}`,
    description: `Order details for ${id} on ${SITE_BRAND_SHORT}.`,
    pathname: `/user/orders/${encodeURIComponent(id)}`,
    robots: PRIVATE_ROUTE_ROBOTS,
  });
}

export default async function UserOrderDetailsPage({ params }: Props) {
  const { invoiceId } = await params;
  const orderNo = decodeURIComponent(invoiceId);
  const res = await fetchCustomerOrderDetails(orderNo);

  if (!res.ok || !res.order) {
    notFound();
  }

  return <OrderDetailsView order={res.order} />;
}
