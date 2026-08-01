import { fetcher } from '@/lib/fetcher';
import { ORDERS_PER_PAGE } from '@/lib/order-utils';

type ApiSuccessResponse<T> = {
  success?: boolean;
  status?: boolean;
  message?: string;
  data?: T;
};

type ApiOrderListItem = {
  id?: number;
  order_no?: string;
  invoice_no?: string;
  tracking_no?: string | null;
  customer_name?: string;
  customer_phone?: string;
  customer_email?: string;
  order_status_id?: number;
  order_status_slug?: string;
  payment_status?: string;
  payment_method?: string | null;
  subtotal?: string | number;
  grand_total?: string | number;
  paid_amount?: string | number;
  due_amount?: string | number;
  delivery_zone?: string | null;
  customer_note?: string | null;
  created_at?: string;
};

type ApiOrderListData = {
  orders?: ApiOrderListItem[];
  pagination?: {
    total?: number;
    current_page?: number;
    last_page?: number;
    per_page?: number;
  };
};

type ApiOrderAddress = {
  id?: number;
  order_id?: number;
  address_type?: string;
  name?: string;
  phone?: string;
  email?: string;
  country?: string;
  division?: string;
  district?: string;
  city?: string;
  area?: string;
  postal_code?: string;
  address_line?: string;
  landmark?: string | null;
};

type ApiOrderItem = {
  id?: number;
  order_id?: number;
  product_id?: number;
  product_name?: string;
  product_slug?: string;
  sku?: string;
  image?: string;
  variant_name?: string;
  color_name?: string;
  capacity_name?: string;
  region_name?: string;
  condition_name?: string;
  quantity?: string | number;
  unit_price?: string | number;
  regular_price?: string | number;
  sale_price?: string | number;
  discount_amount?: string | number;
  subtotal?: string | number;
  total?: string | number;
};

type ApiOrderDetailData = {
  id?: number;
  order_no?: string;
  invoice_no?: string;
  tracking_no?: string | null;
  customer?: {
    name?: string;
    phone?: string;
    email?: string;
  };
  status?: {
    id?: number;
    slug?: string;
    title?: string;
  };
  payment_status?: string;
  payment_method?: string | null;
  amounts?: {
    subtotal?: number;
    product_discount?: number;
    coupon_discount?: number;
    total_discount?: number;
    tax_amount?: number;
    shipping_charge?: number;
    payment_charge?: number;
    grand_total?: number;
    paid_amount?: number;
    due_amount?: number;
  };
  total_items?: number;
  items?: ApiOrderItem[];
  shipping_address?: ApiOrderAddress | null;
  billing_address?: ApiOrderAddress | null;
  order_note?: string | null;
  customer_note?: string | null;
  ordered_at?: string;
  created_at?: string;
};

export type CustomerOrderListItem = {
  id: number;
  orderNo: string;
  invoiceNo: string;
  trackingNo: string | null;
  customerName: string;
  customerPhone: string;
  statusSlug: string;
  statusTitle: string;
  paymentStatus: string;
  paymentMethod: string | null;
  grandTotal: number;
  paidAmount: number;
  dueAmount: number;
  deliveryZone: string | null;
  customerNote: string | null;
  createdAt: string;
};

export type CustomerOrderAddress = {
  name: string;
  phone: string;
  email: string;
  country: string;
  division: string;
  district: string;
  city: string;
  area: string;
  postalCode: string;
  addressLine: string;
  landmark: string | null;
};

export type CustomerOrderLineItem = {
  id: number;
  productId: number;
  productName: string;
  productSlug: string;
  sku: string;
  image: string;
  variantName: string;
  colorName: string;
  capacityName: string;
  regionName: string;
  conditionName: string;
  quantity: number;
  unitPrice: number;
  regularPrice: number;
  salePrice: number;
  discountAmount: number;
  lineTotal: number;
};

export type CustomerOrderDetail = {
  id: number;
  orderNo: string;
  invoiceNo: string;
  trackingNo: string | null;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  statusSlug: string;
  statusTitle: string;
  paymentStatus: string;
  paymentMethod: string | null;
  amounts: {
    subtotal: number;
    productDiscount: number;
    couponDiscount: number;
    totalDiscount: number;
    taxAmount: number;
    shippingCharge: number;
    paymentCharge: number;
    grandTotal: number;
    paidAmount: number;
    dueAmount: number;
  };
  totalItems: number;
  items: CustomerOrderLineItem[];
  shippingAddress: CustomerOrderAddress | null;
  billingAddress: CustomerOrderAddress | null;
  orderNote: string | null;
  customerNote: string | null;
  orderedAt: string;
};

export type CustomerOrdersResult = {
  ok: boolean;
  message: string;
  orders: CustomerOrderListItem[];
  pagination: {
    currentPage: number;
    lastPage: number;
    total: number;
    perPage: number;
  };
};

export type CustomerOrderDetailResult = {
  ok: boolean;
  message: string;
  order: CustomerOrderDetail | null;
};

function isApiSuccess(res: ApiSuccessResponse<unknown>): boolean {
  if (res.success === true) return true;
  if (res.status === true) return true;
  return false;
}

function toNumber(value: string | number | null | undefined): number {
  const num = Number(value ?? 0);
  return Number.isFinite(num) ? num : 0;
}

function slugToTitle(slug: string): string {
  return slug
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function mapOrderListItem(item: ApiOrderListItem): CustomerOrderListItem | null {
  const orderNo = item.order_no?.trim();
  if (!orderNo) return null;

  const statusSlug = item.order_status_slug?.trim() || 'unknown';

  return {
    id: Number(item.id ?? 0),
    orderNo,
    invoiceNo: item.invoice_no?.trim() || orderNo,
    trackingNo: item.tracking_no?.trim() || null,
    customerName: item.customer_name?.trim() || 'Customer',
    customerPhone: item.customer_phone?.trim() || '',
    statusSlug,
    statusTitle: slugToTitle(statusSlug),
    paymentStatus: item.payment_status?.trim() || 'Unpaid',
    paymentMethod: item.payment_method?.trim() || null,
    grandTotal: toNumber(item.grand_total),
    paidAmount: toNumber(item.paid_amount),
    dueAmount: toNumber(item.due_amount),
    deliveryZone: item.delivery_zone?.trim() || null,
    customerNote: item.customer_note?.trim() || null,
    createdAt: item.created_at?.trim() || '',
  };
}

function mapAddress(
  address: ApiOrderAddress | null | undefined,
): CustomerOrderAddress | null {
  if (!address) return null;

  return {
    name: address.name?.trim() || '',
    phone: address.phone?.trim() || '',
    email: address.email?.trim() || '',
    country: address.country?.trim() || '',
    division: address.division?.trim() || '',
    district: address.district?.trim() || '',
    city: address.city?.trim() || '',
    area: address.area?.trim() || '',
    postalCode: address.postal_code?.trim() || '',
    addressLine: address.address_line?.trim() || '',
    landmark: address.landmark?.trim() || null,
  };
}

function mapOrderItem(item: ApiOrderItem): CustomerOrderLineItem | null {
  const productName = item.product_name?.trim();
  if (!productName) return null;

  return {
    id: Number(item.id ?? 0),
    productId: Number(item.product_id ?? 0),
    productName,
    productSlug: item.product_slug?.trim() || '',
    sku: item.sku?.trim() || '',
    image: item.image?.trim() || '',
    variantName: item.variant_name?.trim() || '',
    colorName: item.color_name?.trim() || '',
    capacityName: item.capacity_name?.trim() || '',
    regionName: item.region_name?.trim() || '',
    conditionName: item.condition_name?.trim() || '',
    quantity: toNumber(item.quantity),
    unitPrice: toNumber(item.unit_price),
    regularPrice: toNumber(item.regular_price),
    salePrice: toNumber(item.sale_price),
    discountAmount: toNumber(item.discount_amount),
    lineTotal: toNumber(item.total ?? item.subtotal),
  };
}

function mapOrderDetail(data: ApiOrderDetailData): CustomerOrderDetail | null {
  const orderNo = data.order_no?.trim();
  if (!orderNo) return null;

  const statusSlug = data.status?.slug?.trim() || 'unknown';
  const amounts = data.amounts ?? {};

  return {
    id: Number(data.id ?? 0),
    orderNo,
    invoiceNo: data.invoice_no?.trim() || orderNo,
    trackingNo: data.tracking_no?.trim() || null,
    customerName: data.customer?.name?.trim() || '',
    customerPhone: data.customer?.phone?.trim() || '',
    customerEmail: data.customer?.email?.trim() || '',
    statusSlug,
    statusTitle: data.status?.title?.trim() || slugToTitle(statusSlug),
    paymentStatus: data.payment_status?.trim() || 'Unpaid',
    paymentMethod: data.payment_method?.trim() || null,
    amounts: {
      subtotal: toNumber(amounts.subtotal),
      productDiscount: toNumber(amounts.product_discount),
      couponDiscount: toNumber(amounts.coupon_discount),
      totalDiscount: toNumber(amounts.total_discount),
      taxAmount: toNumber(amounts.tax_amount),
      shippingCharge: toNumber(amounts.shipping_charge),
      paymentCharge: toNumber(amounts.payment_charge),
      grandTotal: toNumber(amounts.grand_total),
      paidAmount: toNumber(amounts.paid_amount),
      dueAmount: toNumber(amounts.due_amount),
    },
    totalItems: Number(data.total_items ?? data.items?.length ?? 0),
    items: (data.items ?? [])
      .map(mapOrderItem)
      .filter((item): item is CustomerOrderLineItem => item !== null),
    shippingAddress: mapAddress(data.shipping_address),
    billingAddress: mapAddress(data.billing_address),
    orderNote: data.order_note?.trim() || null,
    customerNote: data.customer_note?.trim() || null,
    orderedAt:
      data.ordered_at?.trim() || data.created_at?.trim() || '',
  };
}

export async function fetchCustomerOrders(params?: {
  keyword?: string;
  filter?: string;
  page?: number;
  perPage?: number;
}): Promise<CustomerOrdersResult> {
  const page = Math.max(1, params?.page ?? 1);
  const perPage = params?.perPage ?? ORDERS_PER_PAGE;
  const keyword = (params?.keyword ?? '').trim();
  const filter = (params?.filter ?? 'all').trim() || 'all';

  const qs = new URLSearchParams();
  qs.set('page', String(page));
  qs.set('per_page', String(perPage));
  if (keyword) qs.set('keyword', keyword);
  if (filter !== 'all') qs.set('order_status_slug', filter);

  try {
    const res = await fetcher<ApiSuccessResponse<ApiOrderListData>>(
      `/customer/orderlist?${qs.toString()}`,
      { cache: 'no-store' },
      false,
    );

    if (!isApiSuccess(res)) {
      return {
        ok: false,
        message: res.message?.trim() || 'Could not load orders.',
        orders: [],
        pagination: {
          currentPage: page,
          lastPage: 1,
          total: 0,
          perPage,
        },
      };
    }

    const orders = (res.data?.orders ?? [])
      .map(mapOrderListItem)
      .filter((item): item is CustomerOrderListItem => item !== null);

    const pagination = res.data?.pagination ?? {};

    return {
      ok: true,
      message: res.message?.trim() || 'Orders fetched successfully.',
      orders,
      pagination: {
        currentPage: pagination.current_page ?? page,
        lastPage: pagination.last_page ?? 1,
        total: pagination.total ?? orders.length,
        perPage: pagination.per_page ?? perPage,
      },
    };
  } catch {
    return {
      ok: false,
      message: 'Could not load orders.',
      orders: [],
      pagination: {
        currentPage: page,
        lastPage: 1,
        total: 0,
        perPage,
      },
    };
  }
}

export async function fetchCustomerOrderDetails(
  orderNo: string,
): Promise<CustomerOrderDetailResult> {
  const id = String(orderNo ?? '').trim();
  if (!id) {
    return { ok: false, message: 'Invalid order number.', order: null };
  }

  try {
    const res = await fetcher<ApiSuccessResponse<ApiOrderDetailData>>(
      `/customer/order/${encodeURIComponent(id)}`,
      { cache: 'no-store' },
      false,
    );

    if (!isApiSuccess(res) || !res.data) {
      return {
        ok: false,
        message: res.message?.trim() || 'Order not found.',
        order: null,
      };
    }

    const order = mapOrderDetail(res.data);
    if (!order) {
      return { ok: false, message: 'Order not found.', order: null };
    }

    return {
      ok: true,
      message: res.message?.trim() || 'Order details fetched successfully.',
      order,
    };
  } catch {
    return { ok: false, message: 'Could not load order details.', order: null };
  }
}
