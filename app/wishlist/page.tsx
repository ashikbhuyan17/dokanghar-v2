import ProductCard from '@/components/common/ProductCard';
import WishlistInfoBar from '@/components/wishlist/WishlistInfoBar';
import WishlistEmptyState from '@/components/wishlist/WishlistEmptyState';
import { fetchWishlist } from '@/lib/wishlist';
import { mapWishlistItemToHomeProduct } from '@/lib/map-wishlist-product';
import type { Metadata } from 'next';
import { buildPageMeta, PRIVATE_ROUTE_ROBOTS } from '@/lib/site';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = buildPageMeta({
  title: 'Wishlist',
  description: 'Your saved products at Livewire.',
  pathname: '/wishlist',
  robots: PRIVATE_ROUTE_ROBOTS,
});

export default async function WishlistPage() {
  const wishlist = await fetchWishlist();
  const items = [...(wishlist?.data?.wishlists ?? [])].sort((a, b) =>
    b.added_at.localeCompare(a.added_at),
  );
  const entries = items
    .map((item) => ({
      item,
      product: mapWishlistItemToHomeProduct(item),
    }))
    .filter(
      (
        row,
      ): row is {
        item: (typeof items)[number];
        product: NonNullable<ReturnType<typeof mapWishlistItemToHomeProduct>>;
      } => row.product !== null,
    );

  return (
    <main className="min-h-screen max-md:pb-24">
      <div className="mx-auto w-full max-w-[95rem] space-y-5 px-2.5 sm:px-4 lg:px-6 py-4">
        <WishlistInfoBar />

        {entries.length === 0 ? (
          <WishlistEmptyState />
        ) : (
          <div className="grid grid-cols-2 gap-x-2.5 gap-y-4  sm:grid-cols-4  xl:grid-cols-5">
            {entries.map(({ item, product }) => (
              <ProductCard key={item.wishlist_id} product={product} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
