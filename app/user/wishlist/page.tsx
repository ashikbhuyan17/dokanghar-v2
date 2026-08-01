import Link from 'next/link';
import { Heart, ShoppingCart } from 'lucide-react';
import ProductCard from '@/components/common/ProductCard';
import { Button } from '@/components/ui/button';
import { fetchWishlist } from '@/lib/wishlist';
import { mapWishlistItemToHomeProduct } from '@/lib/map-wishlist-product';
import type { Metadata } from 'next';
import { buildPageMeta, PRIVATE_ROUTE_ROBOTS } from '@/lib/site';

export const metadata: Metadata = buildPageMeta({
  title: 'Wishlist',
  description: 'Your saved products at Livewire.',
  pathname: '/user/wishlist',
  robots: PRIVATE_ROUTE_ROBOTS,
});

export default async function UserWishlistPage() {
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
    <div className="space-y-4 py-3 sm:space-y-5 md:px-4 md:py-6 lg:px-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900 sm:text-2xl lg:text-3xl">
          My Wishlist
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          {items.length === 0
            ? 'Save your favorite items for later'
            : `You have ${entries.length} items saved`}
        </p>
      </div>

      {entries.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-center sm:rounded-2xl sm:border-2 sm:border-dashed sm:border-slate-200 sm:bg-white sm:py-16">
          <div className="mb-6 rounded-full bg-blue-50 p-4">
            <Heart className="h-8 w-8 text-primary" />
          </div>
          <h2 className="text-lg font-semibold text-slate-900 sm:text-xl lg:text-2xl">
            Your wishlist is empty
          </h2>
          <p className="mt-2 max-w-sm text-sm text-slate-500">
            Tap the heart on any product to save it here.
          </p>
          <Link href="/" className="mt-6">
            <Button size="lg" className="bg-primary hover:bg-primary/90">
              <ShoppingCart className="mr-2 h-4 w-4" />
              Start Shopping
            </Button>
          </Link>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-x-2.5 gap-y-4 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
            {entries.map(({ item, product }) => (
              <ProductCard key={item.wishlist_id} product={product} />
            ))}
          </div>

          <div className="pt-2 text-center sm:pt-4">
            <Link href="/">
              <Button variant="outline" size="lg">
                Continue Shopping
              </Button>
            </Link>
          </div>
        </>
      )}
    </div>
  );
}
