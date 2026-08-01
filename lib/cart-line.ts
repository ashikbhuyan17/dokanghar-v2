import type { CartItem } from '@/lib/cart-types';

export type CartLineIdentity = Pick<
  CartItem,
  | 'id'
  | 'product_color_id'
  | 'product_variant_id'
  | 'region_variant_id'
  | 'specification_id'
  | 'care_id'
>;

export function getCartLineKey(item: CartLineIdentity): string {
  return [
    item.id,
    item.product_color_id ?? 0,
    item.region_variant_id ?? 0,
    item.specification_id ?? 0,
    item.product_variant_id ?? 0,
    item.care_id ?? 0,
  ].join(':');
}

export function parseCartLineKey(key: string): CartLineIdentity {
  const [
    id,
    product_color_id,
    region_variant_id,
    specification_id,
    product_variant_id,
    care_id,
  ] = key.split(':').map((value) => Number(value));

  return {
    id: Number.isFinite(id) ? id : 0,
    product_color_id: Number.isFinite(product_color_id) ? product_color_id : 0,
    region_variant_id: Number.isFinite(region_variant_id)
      ? region_variant_id
      : 0,
    specification_id: Number.isFinite(specification_id) ? specification_id : 0,
    product_variant_id: Number.isFinite(product_variant_id)
      ? product_variant_id
      : 0,
    care_id: Number.isFinite(care_id) && care_id > 0 ? care_id : null,
  };
}

export function isSameCartLine(a: CartLineIdentity, b: CartLineIdentity): boolean {
  return getCartLineKey(a) === getCartLineKey(b);
}

/** Home / wishlist cards add a simple line without variant selections. */
export function isCatalogCartLine(item: CartItem): boolean {
  return (
    !item.product_color_id &&
    !item.region_variant_id &&
    !item.specification_id &&
    !item.care_id
  );
}

export function mergeCartLines(existing: CartItem, incoming: CartItem): CartItem {
  return {
    ...existing,
    ...incoming,
    slug: incoming.slug?.trim() || existing.slug,
    name: incoming.name || existing.name,
    image: incoming.image || existing.image,
    price: incoming.price,
    qty: existing.qty + incoming.qty,
    available_stock: incoming.available_stock ?? existing.available_stock,
  };
}
