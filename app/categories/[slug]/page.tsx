import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import CatalogProductsShell from '@/components/category/CatalogProductsShell';
import {
  catalogEntityTitle,
  fetchCategoryProducts,
  fetchSubcategoriesByCategory,
} from '@/lib/catalog';
import { parseCatalogSearchParams } from '@/lib/catalog-utils';
import { SITE_BRAND_SHORT, buildPageMeta, slugToLabel } from '@/lib/site';

type PageProps = {
  params: Promise<{ slug: string }>;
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
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const name = slugToLabel(slug);
  return buildPageMeta({
    title: name,
    description: `Shop ${name} products online — great prices & delivery with ${SITE_BRAND_SHORT}.`,
    pathname: `/categories/${slug}`,
    keywords: [name, 'category', SITE_BRAND_SHORT],
  });
}

export default async function CategoryProductsPage({
  params,
  searchParams,
}: PageProps) {
  const { slug } = await params;
  const sp = await searchParams;
  const catalogParams = parseCatalogSearchParams(sp);
  const pathname = `/categories/${slug}`;

  const [productsResult, subcategories] = await Promise.all([
    fetchCategoryProducts(slug, catalogParams),
    fetchSubcategoriesByCategory(slug),
  ]);

  if (!productsResult.ok) notFound();

  const category = productsResult.category;
  const { products, currentPage, lastPage } = productsResult.page;
  const categoryName = catalogEntityTitle(category) || slugToLabel(slug);

  return (
    <main className="min-h-screen bg-white">
      <CatalogProductsShell
        pathname={pathname}
        params={catalogParams}
        title={categoryName}
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Products', href: '/categories' },
          { label: 'Categories', href: '/categories' },
          { label: categoryName },
        ]}
        products={products}
        currentPage={currentPage}
        lastPage={lastPage}
        filters={productsResult.filters}
        bannerImage={category?.banner_image}
        subcategories={subcategories}
        categorySlug={slug}
      />
    </main>
  );
}
