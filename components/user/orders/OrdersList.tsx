import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import OrderMoney from '@/components/user/orders/OrderMoney';
import type { CustomerOrderListItem } from '@/lib/customer-orders';
import {
  formatOrderDate,
  getOrderStatusBadgeVariant,
  getPaymentStatusBadgeVariant,
} from '@/lib/order-utils';

type Props = {
  orders: CustomerOrderListItem[];
  total: number;
};

export default function OrdersList({ orders, total }: Props) {
  if (orders.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-slate-200 px-4 py-8 text-center text-sm text-slate-500">
        No orders match your search or filter.
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <p className="text-xs text-slate-500">
        {total} order{total !== 1 ? 's' : ''}
      </p>

      <ul className="divide-y divide-slate-100 overflow-hidden rounded-lg border border-slate-200 bg-white">
        {orders.map((order) => (
          <li key={order.id}>
            <Link
              href={`/user/orders/${encodeURIComponent(order.orderNo)}`}
              className="flex flex-col gap-2 px-3 py-3 transition hover:bg-primary/[0.03] sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-4"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="truncate text-sm font-semibold text-slate-900">
                    {order.orderNo}
                  </p>
                  <Badge
                    variant={getOrderStatusBadgeVariant(order.statusTitle)}
                    className="h-5 px-1.5 text-[10px]"
                  >
                    {order.statusTitle}
                  </Badge>
                  <Badge
                    variant={getPaymentStatusBadgeVariant(order.paymentStatus)}
                    className="h-5 px-1.5 text-[10px]"
                  >
                    {order.paymentStatus}
                  </Badge>
                </div>

                <p className="mt-1 text-xs text-slate-500">
                  {formatOrderDate(order.createdAt)}
                  {order.deliveryZone ? ` · ${order.deliveryZone}` : ''}
                </p>

                {order.trackingNo ? (
                  <p className="mt-0.5 truncate text-xs text-slate-400">
                    {order.trackingNo}
                  </p>
                ) : null}
              </div>

              <div className="flex shrink-0 items-center justify-between gap-3 sm:flex-col sm:items-end sm:justify-center">
                <div className="text-left sm:text-right">
                  <OrderMoney
                    amount={order.grandTotal}
                    className="text-sm font-bold text-primary sm:text-base"
                  />
                  {order.dueAmount > 0 ? (
                    <p className="text-[11px] text-slate-500">
                      Due{' '}
                      <OrderMoney amount={order.dueAmount} className="font-medium" />
                    </p>
                  ) : null}
                </div>
                <span className="inline-flex items-center text-xs font-semibold text-primary">
                  Details
                  <ChevronRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
