import Link from 'next/link';
import ProductCard from '@/components/common/ProductCard';
import Pagination from '@/components/common/Pagination';
import {
  PRODUCT_COLLECTIONS,
  fetchProductCollection,
  productCollectionHref,
  type ProductCollectionSlug,
} from '@/lib/home-products';

type Props = {
  slug: ProductCollectionSlug;
  page: number;
};

export default async function ProductCollectionPage({ slug, page }: Props) {
  const config = PRODUCT_COLLECTIONS[slug];
  const { products, pagination } = await fetchProductCollection(slug, page);
  const { currentPage, lastPage, total } = pagination;

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white px-4 py-5 shadow-sm sm:px-6">
        <h1 className="text-2xl font-bold text-slate-900">{config.title}</h1>
        <p className="mt-1 text-sm text-slate-500">{config.description}</p>
        {total > 0 ? (
          <p className="mt-2 text-xs font-medium text-slate-600">
            {total} {total === 1 ? 'product' : 'products'}
          </p>
        ) : null}
      </div>

      {products.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-16 text-center">
          <p className="text-sm font-medium text-slate-800">
            No products found
          </p>
          <Link
            href="/"
            className="mt-3 inline-block text-sm font-semibold text-primary"
          >
            Back to home
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}

      <Pagination
        currentPage={currentPage}
        lastPage={lastPage}
        getPageHref={(page) => productCollectionHref(slug, page)}
      />
    </div>
  );
}
