import ProductDetailView from '@/components/product/detail/ProductDetailView';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { fetchProductDetail } from '@/lib/product-api';
import { SITE_BRAND_SHORT, buildPageMeta } from '@/lib/site';
import { resolveProductImageUrl } from '@/lib/product-detail-utils';

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await fetchProductDetail(slug);

  if (!product) {
    return buildPageMeta({
      title: 'Product',
      description: `Shop products at ${SITE_BRAND_SHORT}.`,
      pathname: `/product/${slug}`,
    });
  }

  return buildPageMeta({
    title: product.product_name,
    description: `Buy ${product.product_name} at the best price in Bangladesh — ${SITE_BRAND_SHORT}. EMI, warranty & fast delivery.`,
    pathname: `/product/${product.slug}`,
    keywords: [
      product.product_name,
      product.condition,
      'buy online',
      'smartphone Bangladesh',
      SITE_BRAND_SHORT,
    ],
    ogImage: resolveProductImageUrl(product.image),
  });
}

export default async function ProductPage({ params }: PageProps) {
  const { slug } = await params;
  const product = await fetchProductDetail(slug);
  if (!product) notFound();

  return <ProductDetailView product={product} />;
}
