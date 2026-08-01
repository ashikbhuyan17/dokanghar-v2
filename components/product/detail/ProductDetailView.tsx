import Link from 'next/link';
import ProductGallery from './ProductGallery';
import ProductPurchasePanel from './ProductPurchasePanel';
import RelatedProductsRow from './RelatedProductsRow';
import { ProductDetailProvider } from './ProductDetailProvider';
import { mapRelatedProductToHomeProduct } from '@/lib/product-detail-utils';
import type { ProductDetailData } from '@/lib/product-api-types';

type Props = {
  product: ProductDetailData;
};

export default function ProductDetailView({ product }: Props) {
  const relatedProducts = product.related_products.map(mapRelatedProductToHomeProduct);

  return (
    <ProductDetailProvider product={product}>
      <div className="mx-auto max-w-[95rem] px-3 py-4 sm:px-4 sm:py-6 lg:px-6">
        <nav
          className="mb-4 flex flex-wrap items-center gap-1 text-xs text-slate-500 sm:text-sm"
          aria-label="Breadcrumb"
        >
          <span className="inline-flex items-center gap-1">
            <Link href="/" className="transition hover:text-primary">
              Home
            </Link>
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="text-slate-300">/</span>
            <span className="font-medium text-slate-800">{product.product_name}</span>
          </span>
        </nav>

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2 lg:gap-10 xl:gap-12">
          <div className="lg:sticky lg:top-[calc(9.75rem+5px)] lg:z-20 lg:self-start">
            <ProductGallery />
          </div>
          <div>
            <ProductPurchasePanel />
          </div>
        </div>

        {product.long_description ? (
          <div
            className="prose prose-slate mt-10 max-w-none text-sm leading-relaxed text-slate-700 sm:mt-12 sm:text-base [&_p]:mb-3 [&_p:last-child]:mb-0"
            dangerouslySetInnerHTML={{ __html: product.long_description }}
          />
        ) : null}

        <RelatedProductsRow products={relatedProducts} slug={product.slug} />
      </div>
    </ProductDetailProvider>
  );
}
