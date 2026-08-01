import { resolveApiImage } from '@/lib/home-banners';
import type { HomeProduct } from '@/lib/home-demo-data';
import type { WishlistItem } from '@/lib/wishlist';

export function mapWishlistItemToHomeProduct(
  item: WishlistItem,
): HomeProduct | null {
  const product = item.product;
  const slug = product.slug?.trim();
  const name = product.product_name?.trim();
  if (!slug || !name) return null;

  const sale = Number(product.sale_price ?? 0);
  const regular = Number(product.regular_price ?? 0);
  const price = sale > 0 ? sale : regular;
  const originalPrice = regular > price ? regular : price;
  const discount = Number(product.discount ?? 0);

  return {
    id: String(product.id),
    name,
    slug,
    image: resolveApiImage(product.image),
    price,
    originalPrice,
    discount: discount > 0 ? discount : undefined,
    inStock: price > 0,
    productVariantId: 0,
    productColorId: 0,
  };
}
