import Link from 'next/link';
import { ArrowLeft, MapPin, Package } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import OrderMoney from '@/components/user/orders/OrderMoney';
import OrderItemImagePreview from '@/components/user/orders/OrderItemImagePreview';
import type {
  CustomerOrderAddress,
  CustomerOrderDetail,
} from '@/lib/customer-orders';
import {
  formatOrderDate,
  getOrderStatusBadgeVariant,
  getPaymentStatusBadgeVariant,
  orderImageUrl,
} from '@/lib/order-utils';
import { cn } from '@/lib/utils';

function formatAddress(address: CustomerOrderAddress): string {
  return [
    address.addressLine,
    address.landmark,
    [address.area, address.city].filter(Boolean).join(', '),
    [address.district, address.postalCode].filter(Boolean).join(' '),
  ]
    .filter(Boolean)
    .join(' · ');
}

export default function OrderDetailsView({ order }: { order: CustomerOrderDetail }) {
  const summaryRows = [
    { label: 'Subtotal', value: order.amounts.subtotal },
    order.amounts.productDiscount > 0
      ? { label: 'Discount', value: -order.amounts.productDiscount, discount: true }
      : null,
    order.amounts.couponDiscount > 0
      ? { label: 'Coupon', value: -order.amounts.couponDiscount, discount: true }
      : null,
    order.amounts.taxAmount > 0 ? { label: 'Tax', value: order.amounts.taxAmount } : null,
    order.amounts.shippingCharge > 0
      ? { label: 'Delivery', value: order.amounts.shippingCharge }
      : null,
    order.amounts.paymentCharge > 0
      ? { label: 'Payment fee', value: order.amounts.paymentCharge }
      : null,
  ].filter(Boolean) as Array<{
    label: string;
    value: number;
    discount?: boolean;
  }>;

  return (
    <section className="px-4 py-4 sm:px-6 lg:px-8">
      <Link
        href="/user/orders"
        className="mb-3 inline-flex items-center gap-1 text-sm font-medium text-slate-500 hover:text-primary"
      >
        <ArrowLeft className="h-4 w-4" />
        Back
      </Link>

      <div className="mb-4 rounded-lg border border-slate-200 bg-white p-3 sm:p-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0">
            <h1 className="break-all text-lg font-bold text-slate-900 sm:text-xl">
              {order.orderNo}
            </h1>
            <p className="mt-0.5 text-xs text-slate-500">
              {formatOrderDate(order.orderedAt)} · {order.invoiceNo}
            </p>
            {order.trackingNo ? (
              <p className="mt-0.5 break-all text-xs text-slate-500">
                Tracking: {order.trackingNo}
              </p>
            ) : null}
          </div>
          <div className="flex flex-wrap gap-1.5">
            <Badge variant={getOrderStatusBadgeVariant(order.statusTitle)}>
              {order.statusTitle}
            </Badge>
            <Badge variant={getPaymentStatusBadgeVariant(order.paymentStatus)}>
              {order.paymentStatus}
            </Badge>
          </div>
        </div>

        <div className="mt-3 grid gap-2 text-xs text-slate-600 sm:grid-cols-3">
          <p>
            <span className="text-slate-400">Customer:</span> {order.customerName}
          </p>
          <p>
            <span className="text-slate-400">Phone:</span> {order.customerPhone}
          </p>
          <p>
            <span className="text-slate-400">Items:</span> {order.totalItems}
          </p>
        </div>

        {order.customerNote ? (
          <p className="mt-2 rounded-md bg-amber-50 px-2.5 py-2 text-xs text-amber-900">
            Note: {order.customerNote}
          </p>
        ) : null}
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_17rem]">
        <div className="space-y-3">
          <div className="rounded-lg border border-slate-200 bg-white">
            <div className="flex items-center gap-2 border-b border-slate-100 px-3 py-2.5">
              <Package className="h-4 w-4 text-primary" />
              <h2 className="text-sm font-semibold text-slate-900">
                Products ({order.items.length})
              </h2>
            </div>

            <ul className="divide-y divide-slate-100">
              {order.items.map((item) => (
                <li key={item.id} className="flex gap-3 px-3 py-3">
                  <OrderItemImagePreview
                    src={orderImageUrl(item.image)}
                    alt={item.productName}
                  />

                  <div className="min-w-0 flex-1">
                    {item.productSlug ? (
                      <Link
                        href={`/product/${item.productSlug}`}
                        className="line-clamp-2 text-sm font-medium text-slate-900 hover:text-primary"
                      >
                        {item.productName}
                      </Link>
                    ) : (
                      <p className="line-clamp-2 text-sm font-medium text-slate-900">
                        {item.productName}
                      </p>
                    )}

                    {item.variantName ? (
                      <p className="mt-0.5 line-clamp-2 text-[11px] text-slate-500">
                        {item.variantName}
                      </p>
                    ) : null}

                    <p className="mt-1 text-xs text-slate-500">
                      <OrderMoney amount={item.unitPrice} /> × {item.quantity}
                      {item.sku ? ` · ${item.sku}` : ''}
                    </p>
                  </div>

                  <div className="shrink-0 text-right">
                    <OrderMoney
                      amount={item.lineTotal}
                      className="text-sm font-bold text-primary"
                    />
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {order.shippingAddress ? (
            <div className="rounded-lg border border-slate-200 bg-white p-3">
              <p className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-slate-900">
                <MapPin className="h-3.5 w-3.5 text-primary" />
                Delivery address
              </p>
              <p className="text-xs leading-relaxed text-slate-600">
                {order.shippingAddress.name} · {order.shippingAddress.phone}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                {formatAddress(order.shippingAddress)}
              </p>
            </div>
          ) : null}
        </div>

        <aside className="h-fit rounded-lg border border-slate-200 bg-white p-3 lg:sticky lg:top-24">
          <h2 className="text-sm font-semibold text-slate-900">Summary</h2>

          <div className="mt-2 space-y-1.5">
            {summaryRows.map((row) => (
              <div
                key={row.label}
                className="flex items-center justify-between gap-2 text-xs"
              >
                <span className="text-slate-500">{row.label}</span>
                <OrderMoney
                  amount={Math.abs(row.value)}
                  className={cn(
                    'font-medium',
                    row.discount ? 'text-emerald-700' : 'text-slate-900',
                  )}
                />
              </div>
            ))}
          </div>

          <Separator className="my-2.5" />

          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-semibold text-slate-900">Total</span>
            <OrderMoney
              amount={order.amounts.grandTotal}
              className="text-base font-bold text-primary"
            />
          </div>

          {order.amounts.dueAmount > 0 ? (
            <div className="mt-2 flex items-center justify-between gap-2 rounded-md bg-secondary/20 px-2 py-1.5 text-xs">
              <span className="font-medium text-slate-800">Due</span>
              <OrderMoney amount={order.amounts.dueAmount} className="font-bold" />
            </div>
          ) : null}
        </aside>
      </div>
    </section>
  );
}
