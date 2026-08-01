import { redirect } from 'next/navigation';

type PageProps = {
  params: Promise<{ slug: string; subSlug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function LegacyCategorySubcategoryRedirect({
  params,
  searchParams,
}: PageProps) {
  const { slug, subSlug } = await params;
  const sp = await searchParams;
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
  redirect(`/categories/${slug}/${subSlug}${query ? `?${query}` : ''}`);
}
