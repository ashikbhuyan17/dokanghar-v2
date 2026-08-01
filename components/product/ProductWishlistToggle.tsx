'use client';

import { useClientLoggedIn } from '@/lib/auth-client';
import WishlistButton from '@/components/product/WishlistButton';

type Props = {
  productId: number;
  productSlug: string;
};

export default function ProductWishlistToggle({
  productId,
  productSlug,
}: Props) {
  const loggedIn = useClientLoggedIn();
  if (!loggedIn) return null;

  return (
    <WishlistButton
      productId={productId}
      productSlug={productSlug}
      variant="icon"
      className="absolute right-2 top-2 z-10"
    />
  );
}
