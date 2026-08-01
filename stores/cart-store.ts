import { create } from 'zustand';
import type { Cart, CartItem } from '@/lib/cart-types';
import { getCartLineKey } from '@/lib/cart-line';
import {
  addToCartAction,
  removeFromCartAction,
  updateQuantityAction,
  clearCartAction,
} from '@/lib/cart';
import { isSameCartLine, mergeCartLines } from '@/lib/cart-line';
import {
  clampQtyToAvailableStock,
  getCartItemMaxQty,
} from '@/lib/stock-utils';

let inFlight = 0;
const qtySyncRef = new Map<
  string,
  { timer: ReturnType<typeof setTimeout> | null; version: number }
>();

function normalizeCartItem(item: CartItem): CartItem | null {
  const max = item.available_stock ?? 0;
  if (max <= 0 && item.available_stock != null) return null;
  if (item.available_stock == null) return item;
  const qty = clampQtyToAvailableStock(item.qty, max);
  if (qty <= 0) return null;
  return { ...item, qty, available_stock: max };
}

function optimisticAdd(prev: Cart, item: CartItem): Cart {
  const max = item.available_stock ?? 0;
  if (max <= 0) return prev;

  const normalized = normalizeCartItem(item);
  if (!normalized) return prev;

  const existing = prev.items.find((line) => isSameCartLine(line, normalized));
  if (existing) {
    const next = normalizeCartItem(mergeCartLines(existing, normalized));
    if (!next) {
      return {
        items: prev.items.filter((line) => !isSameCartLine(line, normalized)),
      };
    }
    return {
      items: prev.items.map((line) =>
        isSameCartLine(line, normalized) ? next : line,
      ),
    };
  }
  return { items: [...prev.items, normalized] };
}

function normalizeCart(cart: Cart): Cart {
  return {
    items: cart.items
      .map((item) => normalizeCartItem(item))
      .filter((item): item is CartItem => item != null),
  };
}

export type CartStore = {
  cart: Cart;
  isPending: boolean;
  cartSheetOpen: boolean;
  hydrated: boolean;
  setCartSheetOpen: (open: boolean) => void;
  initFromServerCart: (cart: Cart) => void;
  addItem: (item: CartItem) => void;
  removeItem: (lineKey: string) => void;
  updateItemQuantity: (lineKey: string, qty: number) => void;
  clearCart: () => void;
};

export function ensureCartHydrated(cart: Cart) {
  if (!useCartStore.getState().hydrated) {
    useCartStore.getState().initFromServerCart(cart);
  }
}

export const useCartStore = create<CartStore>((set, get) => {
  const bump = (delta: number) => {
    inFlight += delta;
    set({ isPending: inFlight > 0 });
  };

  return {
    cart: { items: [] },
    isPending: false,
    cartSheetOpen: false,
    hydrated: false,

    setCartSheetOpen: (open) => set({ cartSheetOpen: open }),

    initFromServerCart: (cart) => {
      if (get().hydrated) return;
      set({ cart: normalizeCart(cart), hydrated: true });
    },

    addItem: (item) => {
      const max = item.available_stock ?? 0;
      if (max <= 0) return;

      const normalized = normalizeCartItem(item);
      if (!normalized) return;

      set((state) => ({ cart: optimisticAdd(state.cart, normalized) }));
      bump(1);
      addToCartAction(normalized)
        .then((cart) => set({ cart: normalizeCart(cart) }))
        .catch(() => {})
        .finally(() => bump(-1));
    },

    removeItem: (lineKey) => {
      set((state) => ({
        cart: {
          items: state.cart.items.filter(
            (line) => getCartLineKey(line) !== lineKey,
          ),
        },
      }));
      bump(1);
      removeFromCartAction(lineKey)
        .then((cart) => set({ cart: normalizeCart(cart) }))
        .catch(() => {})
        .finally(() => bump(-1));
    },

    updateItemQuantity: (lineKey, qty) => {
      set((state) => {
        const item = state.cart.items.find(
          (line) => getCartLineKey(line) === lineKey,
        );
        if (!item) return state;
        const max = getCartItemMaxQty(item);
        const clamped =
          Number.isFinite(max) && max > 0
            ? clampQtyToAvailableStock(qty, max)
            : qty > 0
              ? qty
              : 0;
        return {
          cart: {
            items: state.cart.items
              .map((line) =>
                getCartLineKey(line) === lineKey
                  ? { ...line, qty: clamped }
                  : line,
              )
              .filter((line) => line.qty > 0),
          },
        };
      });

      const existing = qtySyncRef.get(lineKey);
      const nextVersion = (existing?.version ?? 0) + 1;
      if (existing?.timer) clearTimeout(existing.timer);

      const timer = setTimeout(() => {
        bump(1);
        updateQuantityAction(lineKey, qty)
          .then((serverCart) => {
            const current = qtySyncRef.get(lineKey);
            if (current?.version === nextVersion) {
              set({ cart: normalizeCart(serverCart) });
            }
          })
          .catch(() => {})
          .finally(() => bump(-1));
      }, 200);

      qtySyncRef.set(lineKey, { timer, version: nextVersion });
    },

    clearCart: () => {
      set({ cart: { items: [] } });
      bump(1);
      clearCartAction()
        .then((cart) => set({ cart }))
        .catch(() => {})
        .finally(() => bump(-1));
    },
  };
});
