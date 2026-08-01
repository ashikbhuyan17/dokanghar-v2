import type { HomeProduct } from '@/lib/home-demo-data';
import { publicFetcher } from '@/lib/fetcher';
import { resolveApiImage } from '@/lib/home-banners';

import { PRODUCTS_PER_PAGE } from '@/lib/product-pagination';

const REVALIDATE = 300;
const HOME_CATEGORY_PRODUCT_LIMIT = PRODUCTS_PER_PAGE;

type ApiVariant = {
  id?: number;
  product_id?: number;
  condition?: string;
  regular_price?: number;
  sale_price?: number;
  discount?: number;
};

export type ApiHomeProduct = {
  id?: number;
  product_name?: string;
  slug?: string;
  image?: string;
  product_type?: string;
  regular_price?: number;
  sale_price?: number;
  discount?: number;
  available_stock?: number;
  variant?: ApiVariant | null;
};

type PaginatedProductsResponse = {
  success?: boolean;
  message?: string;
  data?: ApiHomeProduct[];
  pagination?: {
    current_page?: number;
    last_page?: number;
    per_page?: number;
    total?: number;
  };
};

type CategoriesProductsResponse = {
  success?: boolean;
  message?: string;
  data?: Array<{
    id?: number;
    title?: string;
    slug?: string;
    product_count?: number;
    products?: ApiHomeProduct[];
  }>;
};

export type CategoryWithProducts = {
  id: string;
  title: string;
  slug: string;
  productCount: number;
  products: HomeProduct[];
};

export type ProductCollectionResult = {
  products: HomeProduct[];
  pagination: {
    currentPage: number;
    lastPage: number;
    total: number;
  };
};

export const PRODUCT_COLLECTIONS = {
  'flash-sale': {
    apiPath: '/products/flush-sale',
    title: 'Flash Sale',
    description: 'Limited-time flash prices on popular gadgets.',
  },
  'best-deals': {
    apiPath: '/products/best-deal',
    title: 'Best Deal Products',
    description: 'Hand-picked offers on top brands.',
  },
  trending: {
    apiPath: '/products/trending',
    title: 'Recently Added',
    description: 'Fresh arrivals just landed.',
  },
} as const;

export type ProductCollectionSlug = keyof typeof PRODUCT_COLLECTIONS;

export function isProductCollectionSlug(
  slug: string,
): slug is ProductCollectionSlug {
  return slug in PRODUCT_COLLECTIONS;
}

function isVariantProduct(item: ApiHomeProduct): boolean {
  const type = item.product_type?.trim().toLowerCase();
  return type === 'varient' || type === 'variant';
}

function resolvePricing(item: ApiHomeProduct) {
  if (isVariantProduct(item) && item.variant) {
    return {
      regular: Number(item.variant.regular_price ?? 0),
      sale: Number(item.variant.sale_price ?? 0),
      discount: Number(item.variant.discount ?? 0),
      variantId: Number(item.variant.id ?? 0),
      variantLabel: item.variant.condition?.trim() || undefined,
    };
  }

  return {
    regular: Number(item.regular_price ?? 0),
    sale: Number(item.sale_price ?? 0),
    discount: Number(item.discount ?? 0),
    variantId: 0,
    variantLabel: undefined,
  };
}

export function mapApiHomeProduct(item: ApiHomeProduct): HomeProduct | null {
  const slug = item.slug?.trim();
  const name = item.product_name?.trim();
  if (!slug || !name) return null;

  const { regular, sale, discount, variantId, variantLabel } =
    resolvePricing(item);
  const price = sale > 0 ? sale : regular;
  const originalPrice = regular > 0 ? regular : price;
  const stock = Number(item.available_stock ?? 0);

  return {
    id: String(item.id ?? slug),
    name,
    slug,
    image: resolveApiImage(item.image),
    price,
    originalPrice,
    discount: discount > 0 ? discount : undefined,
    variant: variantLabel,
    inStock: stock > 0,
    productVariantId: variantId > 0 ? variantId : undefined,
    productColorId: 0,
    availableStock: stock,
  };
}

function mapCollectionResult(
  res: PaginatedProductsResponse | null,
): ProductCollectionResult {
  const products = (res?.data ?? [])
    .map(mapApiHomeProduct)
    .filter((item): item is HomeProduct => item !== null);

  return {
    products,
    pagination: {
      currentPage: res?.pagination?.current_page ?? 1,
      lastPage: res?.pagination?.last_page ?? 1,
      total: res?.pagination?.total ?? products.length,
    },
  };
}

function collectionQuery(page: number) {
  const params = new URLSearchParams({ per_page: String(PRODUCTS_PER_PAGE) });
  if (page > 1) params.set('page', String(page));
  return `?${params.toString()}`;
}

async function fetchCollection(
  apiPath: string,
  page = 1,
): Promise<ProductCollectionResult> {
  const res = await publicFetcher<PaginatedProductsResponse>(
    `${apiPath}${collectionQuery(page)}`,
    {},
    REVALIDATE,
  );
  return mapCollectionResult(res);
}

export async function fetchFlashSaleProducts(page = 1) {
  return fetchCollection('/products/flush-sale', page);
}

export async function fetchBestDealProducts(page = 1) {
  return fetchCollection('/products/best-deal', page);
}

export async function fetchTrendingProducts(page = 1) {
  return fetchCollection('/products/trending', page);
}

export async function fetchHomeFlashSale() {
  return (await fetchFlashSaleProducts(1)).products;
}

export async function fetchHomeBestDeals() {
  return (await fetchBestDealProducts(1)).products;
}

export async function fetchHomeTrending() {
  return (await fetchTrendingProducts(1)).products;
}

export async function fetchProductCollection(
  slug: ProductCollectionSlug,
  page = 1,
) {
  return fetchCollection(PRODUCT_COLLECTIONS[slug].apiPath, page);
}

export function productCollectionHref(slug: ProductCollectionSlug, page = 1) {
  if (page <= 1) return `/offer/${slug}`;
  return `/offer/${slug}?page=${page}`;
}

export async function fetchCategoriesWithProducts(): Promise<
  CategoryWithProducts[]
> {
  const res = await publicFetcher<CategoriesProductsResponse>(
    '/categories-products',
    {},
    REVALIDATE,
  );

  if (!res?.success || !Array.isArray(res.data)) return [];

  return res.data
    .map((row) => {
      const slug = row.slug?.trim();
      const title = row.title?.trim();
      if (!slug || !title) return null;

      const products = (row.products ?? [])
        .map(mapApiHomeProduct)
        .filter((item): item is HomeProduct => item !== null)
        .slice(0, HOME_CATEGORY_PRODUCT_LIMIT);

      if (products.length === 0) return null;

      return {
        id: String(row.id ?? slug),
        title,
        slug,
        productCount: Number(row.product_count ?? products.length),
        products,
      };
    })
    .filter((item): item is CategoryWithProducts => item !== null);
}
