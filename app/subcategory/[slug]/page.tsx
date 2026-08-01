import { notFound, redirect } from 'next/navigation';
import { fetchSubcategoryProducts, resolveCategorySlugById } from '@/lib/catalog';
import { parseCatalogSearchParams } from '@/lib/catalog-utils';

/** Legacy `/subcategory/:slug` → `/categories/:categorySlug/:slug` */
export default async function LegacySubcategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { slug } = await params;
  const sp = await searchParams;
  const catalogParams = parseCatalogSearchParams(sp);

  const { ok, subcategory } = await fetchSubcategoryProducts(
    slug,
    catalogParams,
  );

  if (!ok) notFound();

  const categoryId = subcategory?.category_id;
  const categorySlug = categoryId
    ? await resolveCategorySlugById(categoryId)
    : null;

  if (!categorySlug) notFound();

  const qs = new URLSearchParams();
  for (const [key, value] of Object.entries(sp)) {
    if (value === undefined) continue;
    if (Array.isArray(value)) {
      value.forEach((v) => qs.append(key, v));
    } else {
      qs.set(key, value);
    }
  }
  const query = qs.toString();
  redirect(
    `/categories/${categorySlug}/${slug}${query ? `?${query}` : ''}`,
  );
}
