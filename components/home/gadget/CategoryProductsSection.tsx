import ProductShowcase from './ProductShowcase';
import type { CategoryWithProducts } from '@/lib/home-products';

type Props = {
  categories: CategoryWithProducts[];
};

export default function CategoryProductsSection({ categories }: Props) {
  const withProducts = categories.filter(
    (category) => category.products.length > 0,
  );

  if (withProducts.length === 0) return null;

  return (
    <section
      className="space-y-8 px-2.5 sm:px-4 lg:px-6"
      aria-label="Featured categories"
    >
      {withProducts.map((category) => (
        <ProductShowcase
          key={category.id}
          id={`category-${category.slug}`}
          title={category.title}
          subtitle={`${category.productCount} products`}
          products={category.products}
          seeAllHref={`/categories/${category.slug}`}
          layout="grid"
          className="px-0"
        />
      ))}
    </section>
  );
}
