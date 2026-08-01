import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import CatalogProductsShell from '@/components/category/CatalogProductsShell';
import {
  catalogEntityTitle,
  EMPTY_CATALOG_FILTERS,
  fetchCategoryProducts,
  fetchSubcategoriesByCategory,
  fetchSubcategoryProducts,
} from '@/lib/catalog';
import { parseCatalogSearchParams } from '@/lib/catalog-utils';
import { SITE_BRAND_SHORT, buildPageMeta, slugToLabel } from '@/lib/site';

type PageProps = {
  params: Promise<{ slug: string; subSlug: string }>;
  searchParams: Promise<{
    availability?: string;
    color_ids?: string;
    region_variant_ids?: string;
    specification_ids?: string;
    page?: string;
  }>;
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; subSlug: string }>;
}): Promise<Metadata> {
  const { subSlug } = await params;
  const name = slugToLabel(subSlug);
  return buildPageMeta({
    title: name,
    description: `Browse ${name} products at ${SITE_BRAND_SHORT}.`,
    pathname: `/categories/${(await params).slug}/${subSlug}`,
    keywords: [name, 'subcategory', SITE_BRAND_SHORT],
  });
}

export default async function SubcategoryProductsPage({
  params,
  searchParams,
}: PageProps) {
  const { slug, subSlug } = await params;
  const sp = await searchParams;
  const catalogParams = parseCatalogSearchParams(sp);
  const pathname = `/categories/${slug}/${subSlug}`;

  const [productsResult, subcategories, categoryFiltersResult] =
    await Promise.all([
      fetchSubcategoryProducts(subSlug, catalogParams),
      fetchSubcategoriesByCategory(slug),
      fetchCategoryProducts(slug, catalogParams),
    ]);

  if (!productsResult.ok) notFound();

  const subcategory = productsResult.subcategory;
  const { products, currentPage, lastPage } = productsResult.page;
  const subName = catalogEntityTitle(subcategory) || slugToLabel(subSlug);
  const categoryLabel = slugToLabel(slug);
  const filters =
    categoryFiltersResult.filters ??
    productsResult.filters ??
    EMPTY_CATALOG_FILTERS;

  return (
    <main className="min-h-screen bg-white">
      <CatalogProductsShell
        pathname={pathname}
        params={catalogParams}
        title={subName}
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Products', href: '/categories' },
          { label: 'Categories', href: '/categories' },
          { label: categoryLabel, href: `/categories/${slug}` },
          { label: subName },
        ]}
        products={products}
        currentPage={currentPage}
        lastPage={lastPage}
        filters={filters}
        bannerImage={categoryFiltersResult.category?.banner_image}
        subcategories={subcategories}
        categorySlug={slug}
        activeSubSlug={subSlug}
      />
    </main>
  );
}
