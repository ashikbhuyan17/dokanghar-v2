import type { HomeProduct } from '@/lib/home-demo-data';
import { getAbsoluteImageFilename } from '@/lib/site';
import type { RelatedProductApi } from '@/lib/product-api-types';

export function resolveProductImageUrl(path?: string | null): string {
  if (!path?.trim()) return '';
  if (/^https?:\/\//i.test(path)) return path;
  return getAbsoluteImageFilename(path) ?? path;
}

export function mapRelatedProductToHomeProduct(
  product: RelatedProductApi,
): HomeProduct {
  return {
    id: String(product.id),
    name: product.product_name,
    slug: product.slug,
    image: resolveProductImageUrl(product.image),
    price: product.sale_price,
    originalPrice: product.regular_price,
    discount: product.discount,
    inStock: product.available_stock > 0,
  };
}
