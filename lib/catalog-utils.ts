import { PRODUCTS_PER_PAGE } from '@/lib/product-pagination';

export type CatalogAvailability = '' | 'in_stock' | 'pre_order';

export type CatalogSearchParamsInput = {
  availability?: string;
  color_ids?: string | string[];
  region_variant_ids?: string | string[];
  specification_ids?: string | string[];
  page?: string;
};

export type ParsedCatalogParams = {
  availability: CatalogAvailability;
  color_ids: string[];
  region_variant_ids: string[];
  specification_ids: string[];
  page: number;
};

function parseIdList(raw: string | string[] | undefined): string[] {
  if (Array.isArray(raw)) {
    return raw
      .flatMap((value) => String(value).split(','))
      .map((value) => value.trim())
      .filter(Boolean);
  }
  if (!raw) return [];
  return String(raw)
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean);
}

export function hasActiveCatalogFilters(params: ParsedCatalogParams): boolean {
  return (
    Boolean(params.availability) ||
    params.color_ids.length > 0 ||
    params.region_variant_ids.length > 0 ||
    params.specification_ids.length > 0
  );
}

export function parseCatalogSearchParams(
  sp: CatalogSearchParamsInput,
): ParsedCatalogParams {
  const availabilityRaw = String(sp.availability ?? '').trim();
  const availability =
    availabilityRaw === 'in_stock' || availabilityRaw === 'pre_order'
      ? availabilityRaw
      : '';

  const page = Math.max(1, parseInt(String(sp.page ?? '1'), 10) || 1);

  return {
    availability,
    color_ids: parseIdList(sp.color_ids),
    region_variant_ids: parseIdList(sp.region_variant_ids),
    specification_ids: parseIdList(sp.specification_ids),
    page,
  };
}

/** Query string for category/subcategory product APIs. */
export function buildCatalogQueryString(params: ParsedCatalogParams): string {
  const qs = new URLSearchParams();
  qs.set('per_page', String(PRODUCTS_PER_PAGE));
  qs.set('color_ids', params.color_ids.join(','));
  qs.set('region_variant_ids', params.region_variant_ids.join(','));
  qs.set('specification_ids', params.specification_ids.join(','));
  if (params.availability) qs.set('availability', params.availability);
  if (params.page > 1) qs.set('page', String(params.page));
  return `?${qs.toString()}`;
}

export function buildCatalogPageHref(
  pathname: string,
  params: ParsedCatalogParams,
  overrides?: Partial<ParsedCatalogParams>,
) {
  const next = { ...params, ...overrides };
  if (overrides && !('page' in overrides)) {
    next.page = 1;
  }
  return `${pathname}${buildCatalogQueryString(next)}`;
}

export type CatalogPaginated = {
  products: Record<string, unknown>[];
  currentPage: number;
  lastPage: number;
  total: number;
  perPage: number;
};

export function parseCatalogProductsResponse(res: unknown): CatalogPaginated {
  const root = res as {
    success?: boolean;
    status?: boolean;
    data?:
      | Record<string, unknown>[]
      | {
          data?: unknown[];
          current_page?: number;
          last_page?: number;
          total?: number;
          per_page?: number;
        };
    pagination?: {
      current_page?: number;
      last_page?: number;
      total?: number;
      per_page?: number;
    };
  };

  if (Array.isArray(root?.data)) {
    const products = root.data as Record<string, unknown>[];
    const pag = root.pagination;
    const perPage = pag?.per_page ?? PRODUCTS_PER_PAGE;
    return {
      products,
      currentPage: pag?.current_page ?? 1,
      lastPage: pag?.last_page ?? 1,
      total: pag?.total ?? products.length,
      perPage,
    };
  }

  const paginated = root?.data;
  if (!paginated || Array.isArray(paginated)) {
    return {
      products: [],
      currentPage: 1,
      lastPage: 1,
      total: 0,
      perPage: PRODUCTS_PER_PAGE,
    };
  }

  const products = Array.isArray(paginated.data)
    ? (paginated.data as Record<string, unknown>[])
    : [];

  return {
    products,
    currentPage: paginated.current_page ?? 1,
    lastPage: paginated.last_page ?? 1,
    total: paginated.total ?? products.length,
    perPage: paginated.per_page ?? PRODUCTS_PER_PAGE,
  };
}

export function catalogResultsLabel(
  currentPage: number,
  perPage: number,
  total: number,
  pageCount: number,
): string {
  if (total === 0) return 'No products found';
  const start = (currentPage - 1) * perPage + 1;
  const end = Math.min(currentPage * perPage, total);
  const noun = total === 1 ? 'Product' : 'Products';
  if (pageCount <= 1) {
    return `Showing ${start} to ${end} items from ${total} ${noun}`;
  }
  return `Showing ${start} to ${end} items from ${total} ${noun}`;
}

/** Parse `tag_names` JSON string from product rows. */
export function parseProductTagNames(raw: unknown): string[] {
  if (Array.isArray(raw)) {
    return raw.map((t) => String(t).trim()).filter(Boolean);
  }
  if (typeof raw !== 'string' || !raw.trim()) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (Array.isArray(parsed)) {
      return parsed.map((t) => String(t).trim()).filter(Boolean);
    }
  } catch {
    return raw
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
  }
  return [];
}
