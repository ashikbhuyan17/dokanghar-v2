import { create } from 'zustand';
import type { WishlistEntry } from '@/lib/wishlist';

type WishlistStore = {
  count: number;
  productIds: number[];
  slugByProductId: Record<number, string>;
  hydrated: boolean;
  init: (entries: WishlistEntry[], count?: number) => void;
  addProduct: (productId: number, slug: string) => void;
  removeProduct: (productId: number) => void;
  clearAll: () => void;
  getSlug: (productId: number) => string | undefined;
};

export const useWishlistStore = create<WishlistStore>((set, get) => ({
  count: 0,
  productIds: [],
  slugByProductId: {},
  hydrated: false,

  init: (entries, count) => {
    const slugByProductId: Record<number, string> = {};
    const productIds: number[] = [];

    entries.forEach(({ productId, slug }) => {
      if (!productIds.includes(productId)) {
        productIds.push(productId);
      }
      slugByProductId[productId] = slug;
    });

    set({
      productIds,
      slugByProductId,
      count: typeof count === 'number' ? count : productIds.length,
      hydrated: true,
    });
  },

  addProduct: (productId, slug) => {
    const ids = get().productIds;
    const slugByProductId = { ...get().slugByProductId, [productId]: slug };
    if (ids.includes(productId)) {
      set({ slugByProductId, count: ids.length });
      return;
    }
    const next = [...ids, productId];
    set({
      productIds: next,
      slugByProductId,
      count: next.length,
    });
  },

  removeProduct: (productId) => {
    const next = get().productIds.filter((id) => id !== productId);
    const slugByProductId = { ...get().slugByProductId };
    delete slugByProductId[productId];
    set({
      productIds: next,
      slugByProductId,
      count: next.length,
    });
  },

  clearAll: () => {
    set({
      productIds: [],
      slugByProductId: {},
      count: 0,
      hydrated: true,
    });
  },

  getSlug: (productId) => get().slugByProductId[productId],
}));

export function isInWishlist(productId: number) {
  return useWishlistStore.getState().productIds.includes(productId);
}
