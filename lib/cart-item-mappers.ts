import type { CartItem } from '@/lib/cart-types';
import type { HomeProduct } from '@/lib/home-demo-data';
import { formatBDTNumber } from '@/lib/home-demo-data';
import type { ProductDetailData } from '@/lib/product-api-types';
import { resolveProductImageUrl } from '@/lib/product-detail-utils';
import {
  STATIC_PRODUCT,
  type ProductColorId,
  type ProductVariantId,
} from '@/lib/product-demo-data';

/** Used when API stock is missing on a product card. */
export const FALLBACK_AVAILABLE_STOCK = 50;

/** Legacy slug → numeric id map for demo/seed products without numeric ids. */
const SLUG_FALLBACK_CART_IDS: Record<string, number> = {
  'iphone-17-pro-max': 1001,
  'redmi-pad-2': 1002,
  'oneplus-13s': 1003,
  'vivo-y19s-pro': 1004,
  'redmi-note-15-pro-plus': 1005,
  'redmi-15c': 101,
};

const CART_ID_TO_SLUG = Object.fromEntries(
  Object.entries(SLUG_FALLBACK_CART_IDS).map(([slug, id]) => [id, slug]),
) as Record<number, string>;

export function resolveCartItemSlug(item: {
  id: number;
  slug?: string;
}): string | undefined {
  const slug = item.slug?.trim();
  if (slug) return slug;
  return CART_ID_TO_SLUG[item.id];
}

const DEMO_COLOR_IDS: Record<ProductColorId, number> = {
  'moonlight-blue': 1,
  'midnight-black': 2,
  'mint-green': 3,
  'starlight-gold': 4,
};

const DEMO_VARIANT_IDS: Record<ProductVariantId, number> = {
  '4-128': 1,
  '6-128': 2,
  '8-256': 3,
  '12-128': 4,
};

export function mapHomeProductToCartItem(product: HomeProduct): CartItem {
  const numericId = Number(product.id);
  const id =
    Number.isFinite(numericId) && numericId > 0
      ? numericId
      : (SLUG_FALLBACK_CART_IDS[product.id] ?? 9000);

  return {
    id,
    name: product.name,
    slug: product.slug,
    image: product.image,
    qty: 1,
    price: product.price,
    product_color_id: 0,
    product_variant_id: product.productVariantId ?? 0,
    region_variant_id: 0,
    specification_id: 0,
    care_id: null,
    available_stock: product.availableStock ?? FALLBACK_AVAILABLE_STOCK,
  };
}

/** Maps the static demo product detail page selection to a cart line item. */
export function mapStaticProductToCartItem(
  colorId: ProductColorId,
  variantId: ProductVariantId,
  price: number,
): CartItem {
  const color = STATIC_PRODUCT.colors.find((c) => c.id === colorId)!;
  const variant = STATIC_PRODUCT.variants.find((v) => v.id === variantId)!;

  return {
    id: STATIC_PRODUCT.id,
    name: `${STATIC_PRODUCT.name} ( ${variant.label} / ${color.name} )`,
    slug: STATIC_PRODUCT.slug,
    image: color.image,
    qty: 1,
    price,
    product_color_id: DEMO_COLOR_IDS[colorId],
    product_variant_id: DEMO_VARIANT_IDS[variantId],
    region_variant_id: 0,
    specification_id: 0,
    care_id: null,
    available_stock: FALLBACK_AVAILABLE_STOCK,
  };
}

type ProductDetailCartInput = {
  product: ProductDetailData;
  productcolorId: number;
  regionVariantId: number;
  specificationId: number;
  defaultInventoryId: number | null;
  price: number;
  stockCount: number;
  colorTitle?: string;
  regionTitle?: string;
  specificationTitle?: string;
  colorImage?: string;
  careId?: number | null;
  careTitle?: string;
  carePrice?: number;
};

function buildProductDetailCartName(input: ProductDetailCartInput): string {
  const variantParts = [
    input.specificationTitle,
    input.regionTitle,
    input.colorTitle,
  ].filter(Boolean);

  let name = input.product.product_name;
  if (variantParts.length) {
    name += ` ( ${variantParts.join(' / ')} )`;
  }

  if (input.careTitle && input.carePrice && input.carePrice > 0) {
    name += `\nwith ${input.careTitle} (${formatBDTNumber(input.carePrice)} BDT)`;
  }

  return name;
}

/** Maps API product detail selection to a cart line item. */
export function mapProductDetailToCartItem(
  input: ProductDetailCartInput,
): CartItem {
  return {
    id: input.product.id,
    name: buildProductDetailCartName(input),
    slug: input.product.slug,
    image: resolveProductImageUrl(input.colorImage ?? input.product.image),
    qty: 1,
    price: input.price,
    product_color_id: input.productcolorId,
    product_variant_id: input.defaultInventoryId ?? input.specificationId,
    region_variant_id: input.regionVariantId,
    specification_id: input.specificationId,
    care_id: input.careId ?? null,
    available_stock: input.stockCount,
  };
}
