'use server';

import { cookies } from 'next/headers';
import { SignJWT, jwtVerify } from 'jose';
import type { Cart, CartItem } from '@/lib/cart-types';
import {
  isSameCartLine,
  mergeCartLines,
  parseCartLineKey,
} from '@/lib/cart-line';
import { clampQtyToAvailableStock } from '@/lib/stock-utils';

const CART_KEY = 'guest_cart';

function getSecretKey(): Uint8Array {
  const secret = process.env.GUEST_CART_JWT_SECRET?.trim();
  if (!secret) {
    throw new Error(
      'GUEST_CART_JWT_SECRET is not defined in environment variables',
    );
  }
  return new TextEncoder().encode(secret);
}

export type { Cart, CartItem } from '@/lib/cart-types';

async function signCart(cart: Cart): Promise<string> {
  return await new SignJWT({ cart })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(getSecretKey());
}

async function verifyCart(token: string): Promise<Cart | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    const cart = payload.cart as Cart | undefined;

    if (!cart || !Array.isArray(cart.items)) return null;
    return cart;
  } catch {
    return null;
  }
}

export async function getCart(): Promise<Cart> {
  const cookieStore = await cookies();
  const token = cookieStore.get(CART_KEY)?.value;

  if (!token) return { items: [] };

  const cart = await verifyCart(token);
  if (!cart) return { items: [] };

  return cart;
}

export async function setCart(cart: Cart) {
  const token = await signCart(cart);

  const cookieStore = await cookies();
  cookieStore.set(CART_KEY, token, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
  });
}

export async function getCartAction() {
  return getCart();
}

function applyCartItemQty(
  item: CartItem,
  requestedQty: number,
): CartItem | null {
  const max = item.available_stock ?? 0;
  const qty = clampQtyToAvailableStock(requestedQty, max);
  if (qty <= 0) return null;
  return { ...item, qty, available_stock: max };
}

export async function addToCartAction(item: CartItem) {
  const cart = await getCart();
  const max = item.available_stock ?? 0;
  if (max <= 0) return cart;

  const existingIndex = cart.items.findIndex((line) => isSameCartLine(line, item));

  if (existingIndex >= 0) {
    const mergedLine = mergeCartLines(cart.items[existingIndex], item);
    const merged = applyCartItemQty(mergedLine, mergedLine.qty);
    if (merged) {
      cart.items[existingIndex] = merged;
    } else {
      cart.items.splice(existingIndex, 1);
    }
  } else {
    const line = applyCartItemQty(item, item.qty);
    if (line) cart.items.push(line);
  }

  await setCart(cart);
  return cart;
}

export async function removeFromCartAction(lineKey: string) {
  const cart = await getCart();
  const identity = parseCartLineKey(lineKey);

  cart.items = cart.items.filter((line) => !isSameCartLine(line, identity));

  await setCart(cart);
  return cart;
}

export async function updateQuantityAction(lineKey: string, quantity: number) {
  const cart = await getCart();
  const identity = parseCartLineKey(lineKey);
  const item = cart.items.find((line) => isSameCartLine(line, identity));
  if (!item) return cart;

  const max = item.available_stock ?? 0;
  const next = clampQtyToAvailableStock(quantity, max);
  if (next <= 0) {
    cart.items = cart.items.filter((line) => !isSameCartLine(line, identity));
  } else {
    item.qty = next;
  }

  await setCart(cart);
  return cart;
}

export async function clearCartAction() {
  const emptyCart = { items: [] };
  await setCart(emptyCart);
  return emptyCart;
}
