'use client';

import { useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Heart, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { addToWishlist, removeFromWishlist } from '@/lib/wishlist';
import { useWishlistStore } from '@/stores/wishlist-store';
import { buildSignInUrl } from '@/lib/signin';
import { isClientLoggedIn } from '@/lib/auth-client';
import { cn } from '@/lib/utils';

type Props = {
  productId: number;
  productSlug: string;
  className?: string;
  variant?: 'button' | 'icon';
};

export default function WishlistButton({
  productId,
  productSlug,
  className,
  variant = 'button',
}: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const [loading, setLoading] = useState(false);

  const hydrated = useWishlistStore((s) => s.hydrated);
  const inWishlist = useWishlistStore((s) => s.productIds.includes(productId));
  const addProduct = useWishlistStore((s) => s.addProduct);
  const removeProduct = useWishlistStore((s) => s.removeProduct);

  const handleClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!productId || !productSlug || loading) return;

    setLoading(true);
    try {
      if (!isClientLoggedIn()) {
        router.push(buildSignInUrl(pathname || '/'));
        return;
      }

      if (inWishlist) {
        const res = await removeFromWishlist(productSlug);
        if (res.success) {
          removeProduct(productId);
          toast.success('Removed from wishlist');
          router.refresh();
        } else {
          toast.error(res.message || 'Failed to remove from wishlist');
        }
      } else {
        const res = await addToWishlist(productSlug);
        if (res.success) {
          addProduct(productId, productSlug);
          toast.success('Added to wishlist');
          router.refresh();
        } else {
          toast.error(res.message || 'Failed to add to wishlist');
        }
      }
    } catch {
      toast.error('Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  if (variant === 'icon') {
    return (
      <button
        type="button"
        aria-label={inWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
        disabled={loading || !hydrated}
        onClick={handleClick}
        className={cn(
          'inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/80 bg-white/95 text-primary shadow-sm transition hover:scale-105 hover:bg-white disabled:opacity-60',
          className,
        )}
      >
        {loading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Heart
            className={cn(
              'h-4 w-4',
              inWishlist
                ? 'fill-emerald-500 text-emerald-500'
                : 'text-primary',
            )}
          />
        )}
      </button>
    );
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      disabled={loading || !hydrated}
      onClick={handleClick}
      className={className ?? 'flex-1 border-border/70 hover:bg-secondary/10'}
    >
      {loading ? (
        <Loader2 className="mr-2 h-4 w-4 animate-spin text-primary" />
      ) : (
        <Heart
          className={cn(
            'mr-2 h-4 w-4',
            inWishlist
              ? 'fill-emerald-500 text-emerald-500'
              : 'text-primary',
          )}
        />
      )}
      {inWishlist ? 'In Wishlist' : 'Wishlist'}
    </Button>
  );
}
