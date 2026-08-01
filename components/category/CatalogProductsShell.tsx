import CatalogBreadcrumbs from '@/components/category/CatalogBreadcrumbs';
import CatalogBanner from '@/components/category/CatalogBanner';
import Pagination from '@/components/common/Pagination';
import CatalogSidebar from '@/components/category/CatalogSidebar';
import CatalogMobileToolbar from '@/components/category/CatalogMobileToolbar';
import ProductCard from '@/components/common/ProductCard';
import SubcategoryPills from '@/components/category/SubcategoryPills';
import type { CatalogFilters, CatalogSubcategory } from '@/lib/catalog';
import type { HomeProduct } from '@/lib/home-demo-data';
import type { ParsedCatalogParams } from '@/lib/catalog-utils';
import { buildCatalogPageHref } from '@/lib/catalog-utils';
import { cn } from '@/lib/utils';

/** Shared min height for catalog sidebar + product column on large screens. */
const CATALOG_PANE_MIN_H =
  'min-h-[34rem] lg:min-h-[calc(100dvh-var(--site-header-height,3.5rem)-12rem)]';

type Props = {
  pathname: string;
  params: ParsedCatalogParams;
  title: string;
  breadcrumbs: Array<{ label: string; href?: string }>;
  products: HomeProduct[];
  currentPage: number;
  lastPage: number;
  filters: CatalogFilters;
  bannerImage?: string | null;
  subcategories?: CatalogSubcategory[];
  categorySlug?: string;
  activeSubSlug?: string;
};

export default function CatalogProductsShell({
  pathname,
  params,
  title,
  breadcrumbs,
  products,
  currentPage,
  lastPage,
  filters,
  bannerImage,
  subcategories = [],
  categorySlug,
  activeSubSlug,
}: Props) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-slate-50/80">
      <div className="mx-auto w-full max-w-[95rem] space-y-4 px-2.5 py-4 sm:px-4 sm:py-6 md:space-y-6 lg:px-6">
        <CatalogBreadcrumbs items={breadcrumbs} />

        <CatalogBanner imagePath={bannerImage} alt={title} />

        {subcategories.length > 0 && categorySlug ? (
          <SubcategoryPills
            categorySlug={categorySlug}
            subcategories={subcategories}
            activeSubSlug={activeSubSlug}
            params={params}
          />
        ) : null}

        <div className="flex flex-col gap-4 lg:flex-row lg:items-stretch lg:gap-6">
          <CatalogSidebar
            pathname={pathname}
            params={params}
            filters={filters}
            className={CATALOG_PANE_MIN_H}
            hideMobileTrigger
          />

          <section
            className={cn(
              'flex min-w-0 flex-1 flex-col overflow-visible',
              CATALOG_PANE_MIN_H,
            )}
          >
            <CatalogMobileToolbar
              title={title}
              pathname={pathname}
              params={params}
              filters={filters}
            />
            {products.length === 0 ? (
              <div className="flex min-h-0 flex-1 flex-col">
                <div className="flex flex-1 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-20 text-center shadow-sm">
                  <p className="text-lg font-semibold text-slate-900">
                    {`No products in ${title}`}
                  </p>
                  <p className="mt-2 text-sm text-slate-500">
                    Try another subcategory or adjust your filters.
                  </p>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-x-2.5 gap-y-4 sm:grid-cols-3  md:grid-cols-4  lg:grid-cols-3 xl:grid-cols-4">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}

            <Pagination
              currentPage={currentPage}
              lastPage={lastPage}
              getPageHref={(page) =>
                buildCatalogPageHref(pathname, params, { page })
              }
            />
          </section>
        </div>
      </div>
    </div>
  );
}
