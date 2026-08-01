'use server';

import { cookies } from 'next/headers';
import { AUTH_TOKEN_COOKIE } from '@/lib/auth-cookies';

export type WishlistMutationResult = {
  ok: boolean;
  success?: boolean;
  message?: string;
};

export type WishlistItem = {
  wishlist_id: number;
  product: {
    id: number;
    product_name: string;
    slug: string;
    image?: string;
    regular_price?: number;
    sale_price?: number;
    discount?: number;
  };
  added_at: string;
};

export type WishlistEntry = {
  productId: number;
  slug: string;
};

export type WishlistSummary = {
  count: number;
  productIds: number[];
  entries: WishlistEntry[];
};

type WishlistResponse = {
  success?: boolean;
  message?: string;
  data?: {
    total?: number;
    wishlists?: WishlistItem[];
  };
};

function apiBaseUrl(): string {
  return process.env.NEXT_PUBLIC_API_URL?.trim() ?? '';
}

async function authHeaders(): Promise<Record<string, string>> {
  const token = (await cookies()).get(AUTH_TOKEN_COOKIE)?.value?.trim();
  return {
    Accept: 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function parseMutationResult(
  res: Response,
): Promise<WishlistMutationResult> {
  let data: Record<string, unknown> = {};
  try {
    data = (await res.json()) as Record<string, unknown>;
  } catch {
    data = {};
  }

  return {
    ok: res.ok,
    success: data.success === true,
    message: typeof data.message === 'string' ? data.message : undefined,
  };
}

export async function fetchWishlist(): Promise<WishlistResponse> {
  const apiUrl = apiBaseUrl();
  if (!apiUrl) {
    return { success: false, message: 'API URL is not configured.' };
  }

  try {
    const res = await fetch(`${apiUrl}/customer/wishlists`, {
      method: 'GET',
      headers: await authHeaders(),
      cache: 'no-store',
    });

    try {
      return (await res.json()) as WishlistResponse;
    } catch {
      return { success: false, message: 'Invalid response from server.' };
    }
  } catch {
    return { success: false, message: 'Network error. Please try again.' };
  }
}

export async function addToWishlist(
  productSlug: string,
): Promise<WishlistMutationResult> {
  const slug = productSlug.trim();
  if (!slug) {
    return { ok: false, success: false, message: 'Product slug is required.' };
  }

  const apiUrl = apiBaseUrl();
  if (!apiUrl) {
    return { ok: false, success: false, message: 'API URL is not configured.' };
  }

  try {
    const res = await fetch(
      `${apiUrl}/customer/wishlist/${encodeURIComponent(slug)}`,
      {
        method: 'POST',
        headers: await authHeaders(),
        cache: 'no-store',
      },
    );
    return parseMutationResult(res);
  } catch {
    return { ok: false, success: false, message: 'Network error. Please try again.' };
  }
}

export async function removeFromWishlist(
  productSlug: string,
): Promise<WishlistMutationResult> {
  const slug = productSlug.trim();
  if (!slug) {
    return { ok: false, success: false, message: 'Product slug is required.' };
  }

  const apiUrl = apiBaseUrl();
  if (!apiUrl) {
    return { ok: false, success: false, message: 'API URL is not configured.' };
  }

  try {
    const res = await fetch(
      `${apiUrl}/customer/wishlist/${encodeURIComponent(slug)}`,
      {
        method: 'DELETE',
        headers: await authHeaders(),
        cache: 'no-store',
      },
    );
    return parseMutationResult(res);
  } catch {
    return { ok: false, success: false, message: 'Network error. Please try again.' };
  }
}

export async function clearWishlist(): Promise<WishlistMutationResult> {
  const apiUrl = apiBaseUrl();
  if (!apiUrl) {
    return { ok: false, success: false, message: 'API URL is not configured.' };
  }

  try {
    const res = await fetch(`${apiUrl}/customer/wishlists/clear`, {
      method: 'DELETE',
      headers: await authHeaders(),
      cache: 'no-store',
    });
    return parseMutationResult(res);
  } catch {
    return { ok: false, success: false, message: 'Network error. Please try again.' };
  }
}

export async function getWishlistSummary(): Promise<WishlistSummary> {
  const res = await fetchWishlist();
  const items = res.data?.wishlists ?? [];
  const entries: WishlistEntry[] = items
    .map((item) => ({
      productId: item.product?.id,
      slug: item.product?.slug ?? '',
    }))
    .filter(
      (entry): entry is WishlistEntry =>
        Boolean(entry.productId && entry.slug),
    );

  return {
    count: res.data?.total ?? entries.length,
    productIds: entries.map((entry) => entry.productId),
    entries,
  };
}
