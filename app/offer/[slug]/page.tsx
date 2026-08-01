import OfferBuySaveMore from '@/components/offer/OfferBuySaveMore';
import OfferDailyDeals from '@/components/offer/OfferDailyDeals';
import OfferStaticFallback from '@/components/offer/OfferStaticFallback';
import ProductCollectionPage from '@/components/products/ProductCollectionPage';
import Link from 'next/link';
import type { Metadata } from 'next';
import {
  PRODUCT_COLLECTIONS,
  isProductCollectionSlug,
} from '@/lib/home-products';
import { SITE_BRAND_SHORT, buildPageMeta, slugToLabel } from '@/lib/site';

export const revalidate = 300;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;

  if (isProductCollectionSlug(slug)) {
    const config = PRODUCT_COLLECTIONS[slug];
    return buildPageMeta({
      title: config.title,
      description: config.description,
      pathname: `/offer/${slug}`,
      keywords: [config.title, 'offers', 'deals', SITE_BRAND_SHORT],
    });
  }

  if (slug === 'deals') {
    return buildPageMeta({
      title: 'Daily deals',
      description: `Shop daily deals and limited-time savings across groceries and essentials — ${SITE_BRAND_SHORT}.`,
      pathname: '/offer/deals',
      keywords: ['daily deals', 'grocery offers', 'flash savings', SITE_BRAND_SHORT],
    });
  }
  if (slug === 'buy-save-more') {
    return buildPageMeta({
      title: 'Buy & save more — flash sale',
      description: `Flash sale prices and stack-up savings on groceries and essentials — ${SITE_BRAND_SHORT}.`,
      pathname: '/offer/buy-save-more',
      keywords: ['flash sale', 'buy and save', 'grocery deals', SITE_BRAND_SHORT],
    });
  }
  const label = slugToLabel(slug);
  return buildPageMeta({
    title: `${label} offers`,
    description: `Discover ${label} offers, bundles, and limited-time savings — ${SITE_BRAND_SHORT}.`,
    pathname: `/offer/${slug}`,
    keywords: [label, 'offers', 'deals', SITE_BRAND_SHORT],
  });
}

export default async function OfferPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string }>;
}) {
  const { slug } = await params;
  const sp = await searchParams;
  const page = Math.max(1, parseInt(String(sp.page ?? '1'), 10) || 1);

  const crumbLabel =
    slug === 'deals'
      ? 'Daily deals'
      : slug === 'buy-save-more'
        ? 'Buy & save more'
        : isProductCollectionSlug(slug)
          ? PRODUCT_COLLECTIONS[slug].title
          : slug;

  return (
    <div className="max-w-[95rem] mx-auto px-4 py-4">
      <div className="text-sm text-gray-500 justify-between flex items-start mb-4 border-b border-gray-200 pb-3">
        <div>
          <Link href="/">Home</Link> &gt;{' '}
          <span className="text-gray-700">{crumbLabel}</span>
        </div>
        <div className="text-black font-semibold">{crumbLabel}</div>
      </div>
      {slug === 'deals' ? (
        <OfferDailyDeals />
      ) : slug === 'buy-save-more' ? (
        <OfferBuySaveMore />
      ) : isProductCollectionSlug(slug) ? (
        <ProductCollectionPage slug={slug} page={page} />
      ) : (
        <OfferStaticFallback />
      )}
    </div>
  );
}
