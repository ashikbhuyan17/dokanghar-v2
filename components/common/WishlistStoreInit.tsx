'use client';

import { useLayoutEffect } from 'react';
import { useWishlistStore } from '@/stores/wishlist-store';
import type { WishlistEntry } from '@/lib/wishlist';

export default function WishlistStoreInit({
  entries,
  count = 0,
}: {
  entries: WishlistEntry[];
  count?: number;
}) {
  useLayoutEffect(() => {
    useWishlistStore.getState().init(entries, count);
  }, [entries, count]);

  return null;
}
