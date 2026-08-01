'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ShoppingCart, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  type HomeProduct,
  discountPercent,
  formatBDTNumber,
} from '@/lib/home-demo-data';
import { mapHomeProductToCartItem } from '@/lib/cart-item-mappers';
import { isCatalogCartLine } from '@/lib/cart-line';
import { useCartStore } from '@/stores/cart-store';
import AddedToCartButton from '@/components/product/AddedToCartButton';
import ProductWishlistToggle from '@/components/product/ProductWishlistToggle';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

type ProductCardProps = {
  product: HomeProduct;
  variant?: 'default' | 'compact';
};

function ProductPrice({
  price,
  originalPrice,
  compact,
}: {
  price: number;
  originalPrice: number;
  compact?: boolean;
}) {
  const hasDiscount = originalPrice > price;

  return (
    <div className="mt-2 flex min-w-0 flex-nowrap items-baseline gap-x-1 tabular-nums sm:gap-x-2">
      <span
        className={cn(
          'inline-flex shrink-0 items-baseline whitespace-nowrap font-bold leading-none text-primary',
          compact ? 'text-xs' : 'text-base',
        )}
      >
        <span className="font-extrabold">৳</span>
        {formatBDTNumber(price)}
      </span>
      {hasDiscount && (
        <span
          className={cn(
            'inline-flex shrink-0 items-baseline whitespace-nowrap font-semibold leading-none text-slate-400 line-through',
            compact ? 'text-[10px]' : 'text-xs',
          )}
        >
          <span className="font-bold">৳</span>
          {formatBDTNumber(originalPrice)}
        </span>
      )}
    </div>
  );
}

export default function ProductCard({
  product,
  variant = 'default',
}: ProductCardProps) {
  const router = useRouter();
  const addItem = useCartStore((s) => s.addItem);
  const cart = useCartStore((s) => s.cart);
  const discount =
    product.discount != null && product.discount > 0
      ? product.discount
      : discountPercent(product.price, product.originalPrice);
  const inStock = product.inStock !== false;
  const productHref = `/product/${product.slug}`;
  const productId = Number(product.id) || 0;
  const cartId = mapHomeProductToCartItem(product).id;
  const lineInCart = cart.items.find(
    (item) => item.id === cartId && isCatalogCartLine(item),
  );

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!inStock || lineInCart) return;
    addItem(mapHomeProductToCartItem(product));
    toast.success('Added to cart');
  };

  const handleBuyNow = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!inStock) return;
    if (!lineInCart) {
      addItem(mapHomeProductToCartItem(product));
    }
    router.push('/cart');
  };

  return (
    <article
      className={cn(
        'group flex h-full flex-col overflow-hidden rounded-lg border border-slate-200/80 bg-white shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-lg',
        variant === 'compact' && 'min-w-[10.5rem] sm:min-w-[12rem]',
      )}
    >
      <div className="relative">
        {discount > 0 && (
          <span className="absolute left-0 top-0 z-10 rounded-br-lg bg-red-500 px-2 py-1 text-[10px] font-bold text-white sm:text-xs">
            -{discount}%
          </span>
        )}

        {productId > 0 && product.slug ? (
          <ProductWishlistToggle
            productId={productId}
            productSlug={product.slug}
          />
        ) : null}

        <Link href={productHref} className="block">
          <div className="relative aspect-square bg-gradient-to-b from-slate-50 to-white p-2 sm:p-4">
            <Image
              src={product.image}
              alt={product.name}
              fill
              sizes="(max-width: 640px) 45vw, (max-width: 1024px) 25vw, 200px"
              className="object-contain p-2 transition-transform duration-300 group-hover:scale-105"
            />
          </div>
        </Link>
      </div>

      <div className="flex flex-1 flex-col items-start p-2 lg:p-3 xl:p-4">
        <Link href={productHref} className="w-full text-left">
          <h3 className="line-clamp-2 min-h-[2.25rem] text-xs font-semibold leading-snug text-slate-900 transition-colors group-hover:text-primary sm:min-h-[2.5rem] sm:text-sm">
            {product.name}
          </h3>
        </Link>

        <ProductPrice
          price={product.price}
          originalPrice={product.originalPrice}
          compact={variant === 'compact'}
        />

        <div className="mt-auto w-full flex flex-row items-stretch gap-1.5 pt-2 md:gap-2 md:pt-2.5">
          {lineInCart ? (
            <AddedToCartButton className="h-7 min-h-0 min-w-0 flex-1 rounded-full py-0 px-1.5 leading-none md:h-8 md:px-2.5" />
          ) : (
            <Button
              size="sm"
              disabled={!inStock}
              onClick={handleAddToCart}
              className="inline-flex h-7 min-h-0 min-w-0 flex-1 items-center justify-center gap-1 whitespace-nowrap rounded-full bg-primary py-0 px-1.5 text-[10px] font-medium leading-none shadow-none hover:bg-primary/90 sm:text-[11px] md:h-8 md:px-2.5 md:text-xs"
            >
              <ShoppingCart
                className="hidden h-3 w-3 shrink-0 xl:block"
                aria-hidden
              />
              <span className="truncate">
                {inStock ? 'Add to Cart' : 'Out of Stock'}
              </span>
            </Button>
          )}
          <Button
            size="sm"
            disabled={!inStock}
            onClick={handleBuyNow}
            className="inline-flex h-7 min-h-0 min-w-0 flex-1 items-center justify-center gap-1 whitespace-nowrap rounded-full bg-secondary py-0 px-1.5 text-[10px] font-medium leading-none text-white shadow-none hover:bg-secondary/90 disabled:opacity-60 sm:text-[11px] md:h-8 md:px-2.5 md:text-xs"
          >
            <Zap className="hidden h-3 w-3 shrink-0 xl:block" aria-hidden />
            <span className="truncate">Buy Now</span>
          </Button>
        </div>
      </div>
    </article>
  );
}
