import ProductCard from '@/components/common/ProductCard';
import type { HomeProduct } from '@/lib/home-demo-data';

type Props = {
  products: HomeProduct[];
  emptyTitle?: string;
  emptyHint?: string;
};

export default function ProductList({
  products,
  emptyTitle = 'No products found',
  emptyHint = 'Try changing filters or browse another category.',
}: Props) {
  if (!products.length) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-20 text-center shadow-sm">
        <p className="text-lg font-semibold text-slate-900">{emptyTitle}</p>
        <p className="mt-2 text-sm text-slate-500">{emptyHint}</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-2 sm:gap-2.5 md:grid-cols-3 md:gap-3 xl:grid-cols-4">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
