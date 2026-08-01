import { publicFetcher } from '@/lib/fetcher';
import {
  buildCatalogQueryString,
  parseCatalogProductsResponse,
  type ParsedCatalogParams,
} from '@/lib/catalog-utils';
import { mapApiHomeProduct, type ApiHomeProduct } from '@/lib/home-products';
import type { HomeProduct } from '@/lib/home-demo-data';

const CATALOG_REVALIDATE = 60;
const META_REVALIDATE = 300;

export type ProductTag = {
  id: number;
  name: string;
};

export type CatalogCategory = {
  id?: number;
  title?: string;
  name?: string;
  slug?: string;
  image?: string | null;
  banner_image?: string | null;
};

export type CatalogSubcategory = {
  id?: number;
  title?: string;
  name?: string;
  slug?: string;
  category_id?: string | number;
  banner_image?: string | null;
  image?: string | null;
};

export type CatalogBrand = {
  id: string;
  title: string;
  slug?: string;
};

export type CatalogFilterOption = {
  id: string;
  name: string;
  key?: string;
};

export type CatalogFilters = {
  availability: CatalogFilterOption[];
  colors: CatalogFilterOption[];
  region_variants: CatalogFilterOption[];
  specifications: CatalogFilterOption[];
};

export type CatalogAppliedFilters = {
  availability: string | null;
  color_ids: string[];
  region_variant_ids: string[];
  specification_ids: string[];
};

export const EMPTY_CATALOG_FILTERS: CatalogFilters = {
  availability: [],
  colors: [],
  region_variants: [],
  specifications: [],
};

export function catalogFilterOptionLabel(
  option: CatalogFilterOption,
  fallbackPrefix = 'Option',
): string {
  return option.name.trim() || `${fallbackPrefix} ${option.id}`;
}

export type CatalogProductsPage = {
  products: HomeProduct[];
  currentPage: number;
  lastPage: number;
  total: number;
  perPage: number;
};

type CatalogProductsApiResponse = {
  success?: boolean;
  status?: boolean;
  message?: string;
  data?: ApiHomeProduct[];
  pagination?: {
    current_page?: number;
    last_page?: number;
    per_page?: number;
    total?: number;
  };
  category?: CatalogCategory;
  subcategory?: CatalogSubcategory;
  filters?: {
    availability?: Array<{
      id?: string | number;
      key?: string;
      name?: string | null;
    }>;
    colors?: Array<{ id?: string | number; name?: string | null }>;
    region_variants?: Array<{ id?: string | number; name?: string | null }>;
    specifications?: Array<{ id?: string | number; name?: string | null }>;
  };
  applied_filters?: CatalogAppliedFilters;
};

function mapFilterOption(
  row: {
    id?: string | number;
    name?: string | null;
    key?: string;
  },
  fallbackPrefix: string,
): CatalogFilterOption | null {
  const id = String(row.id ?? row.key ?? '').trim();
  if (!id) return null;

  const name =
    row.name?.trim() ||
    row.key?.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()) ||
    `${fallbackPrefix} ${id}`;

  return {
    id,
    name,
    ...(row.key?.trim() ? { key: row.key.trim() } : {}),
  };
}

function parseCatalogFilters(
  res?: CatalogProductsApiResponse | null,
): CatalogFilters {
  const filters = res?.filters;
  if (!filters) return EMPTY_CATALOG_FILTERS;

  return {
    availability: (filters.availability ?? []).flatMap((row) => {
      const mapped = mapFilterOption(
        { id: row.id, name: row.name, key: row.key },
        'Availability',
      );
      return mapped ? [mapped] : [];
    }),
    colors: (filters.colors ?? []).flatMap((row) => {
      const mapped = mapFilterOption(row, 'Color');
      return mapped ? [mapped] : [];
    }),
    region_variants: (filters.region_variants ?? []).flatMap((row) => {
      const mapped = mapFilterOption(row, 'Variant');
      return mapped ? [mapped] : [];
    }),
    specifications: (filters.specifications ?? []).flatMap((row) => {
      const mapped = mapFilterOption(row, 'Spec');
      return mapped ? [mapped] : [];
    }),
  };
}

function parseAppliedFilters(
  res?: CatalogProductsApiResponse | null,
): CatalogAppliedFilters {
  const applied = res?.applied_filters;
  return {
    availability: applied?.availability ?? null,
    color_ids: (applied?.color_ids ?? []).map(String),
    region_variant_ids: (applied?.region_variant_ids ?? []).map(String),
    specification_ids: (applied?.specification_ids ?? []).map(String),
  };
}

export function catalogEntityTitle(
  entity?: { title?: string; name?: string } | null,
): string {
  return entity?.title?.trim() || entity?.name?.trim() || '';
}

function mapProductsPage(res: unknown): CatalogProductsPage {
  const parsed = parseCatalogProductsResponse(res);
  const products = parsed.products
    .map((row) => mapApiHomeProduct(row as ApiHomeProduct))
    .filter((item): item is HomeProduct => item !== null);

  return {
    products,
    currentPage: parsed.currentPage,
    lastPage: parsed.lastPage,
    total: parsed.total,
    perPage: parsed.perPage,
  };
}

function isCatalogSuccess(res: unknown): boolean {
  const root = res as { success?: boolean; status?: boolean };
  if (root.success === true) return true;
  if (root.status === true) return true;
  return false;
}

export async function fetchProductTags(): Promise<ProductTag[]> {
  try {
    const res = (await publicFetcher('/product-tags', {}, META_REVALIDATE)) as {
      data?: ProductTag[];
    };
    return Array.isArray(res?.data) ? res.data : [];
  } catch {
    return [];
  }
}

export async function fetchSubcategoriesByCategory(
  categorySlug: string,
): Promise<CatalogSubcategory[]> {
  try {
    const res = (await publicFetcher(
      `/subcategories/${categorySlug}`,
      {},
      META_REVALIDATE,
    )) as {
      success?: boolean;
      data?: CatalogSubcategory[];
    };

    if (!res?.success || !Array.isArray(res.data)) return [];

    return res.data.map((row) => ({
      ...row,
      name: catalogEntityTitle(row),
    }));
  } catch {
    return [];
  }
}

export async function fetchCategoryBrands(
  categorySlug: string,
): Promise<CatalogBrand[]> {
  try {
    const res = (await publicFetcher(
      `/category/${categorySlug}/brands`,
      {},
      META_REVALIDATE,
    )) as {
      success?: boolean;
      data?: Array<{
        id?: string | number;
        title?: string;
        name?: string;
        slug?: string;
      }>;
    };

    if (res?.success && Array.isArray(res.data) && res.data.length > 0) {
      return res.data.flatMap((item): CatalogBrand[] => {
        const id = String(item.id ?? '').trim();
        const title = catalogEntityTitle(item);
        if (!id || !title) return [];

        const slug = item.slug?.trim();
        return [{ id, title, ...(slug ? { slug } : {}) }];
      });
    }
  } catch {
    /* ignore */
  }

  return [];
}

export async function fetchCategoryProducts(
  categorySlug: string,
  params: ParsedCatalogParams,
) {
  const qs = buildCatalogQueryString(params);
  const res = await publicFetcher<CatalogProductsApiResponse>(
    `/category/${categorySlug}/products${qs}`,
    {},
    CATALOG_REVALIDATE,
  );

  return {
    ok: isCatalogSuccess(res),
    page: mapProductsPage(res),
    category: res?.category,
    filters: parseCatalogFilters(res),
    appliedFilters: parseAppliedFilters(res),
    response: res,
  };
}

export async function fetchSubcategoryProducts(
  subcategorySlug: string,
  params: ParsedCatalogParams,
) {
  const qs = buildCatalogQueryString(params);
  const res = await publicFetcher<CatalogProductsApiResponse>(
    `/subcategory/${subcategorySlug}/products${qs}`,
    {},
    CATALOG_REVALIDATE,
  );

  return {
    ok: isCatalogSuccess(res),
    page: mapProductsPage(res),
    subcategory: res?.subcategory,
    filters: parseCatalogFilters(res),
    appliedFilters: parseAppliedFilters(res),
    response: res,
  };
}

export async function resolveCategorySlugById(
  categoryId: string | number,
): Promise<string | null> {
  try {
    const res = (await publicFetcher('/categories', {}, META_REVALIDATE)) as {
      data?: { id?: number | string; slug?: string }[];
      success?: boolean;
    };
    const id = String(categoryId);
    const match = res?.data?.find((c) => String(c.id) === id);
    return match?.slug?.trim() || null;
  } catch {
    return null;
  }
}
