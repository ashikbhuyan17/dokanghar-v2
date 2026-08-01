'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Eye, ShoppingCart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatBDTNumber } from '@/lib/home-demo-data';
import { useCartStore } from '@/stores/cart-store';
import AddedToCartButton from '@/components/product/AddedToCartButton';
import { isCatalogCartLine } from '@/lib/cart-line';
import ProductWishlistToggle from '@/components/product/ProductWishlistToggle';
import type { WishlistItem } from '@/lib/wishlist';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

type WishlistCardProps = {
  item: WishlistItem;
};

function wishlistImage(path?: string) {
  const trimmed = (path ?? '').trim().replace(/^\/+/, '');
  if (!trimmed) return '/product_image.webp';
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed;
  }
  const base = (process.env.NEXT_PUBLIC_IMG_URL ?? '').replace(/\/+$/, '');
  return base ? `${base}/${trimmed}` : `/${trimmed}`;
}

function WishlistCardPrice({
  price,
  originalPrice,
}: {
  price: number;
  originalPrice: number;
}) {
  const hasDiscount = originalPrice > price;

  return (
    <div className="mt-2 flex min-h-[1.35rem] flex-nowrap items-baseline gap-x-2 gap-y-0 text-base tabular-nums">
      <span className="flex shrink-0 items-baseline gap-1 font-bold leading-none text-primary">
        <span className="font-extrabold">৳</span>
        {formatBDTNumber(price)}
      </span>
      {hasDiscount && (
        <span className="flex min-w-0 shrink items-baseline gap-1 font-bold leading-none text-slate-400 line-through">
          <span className="font-extrabold">৳</span>
          <span className="truncate">{formatBDTNumber(originalPrice)}</span>
        </span>
      )}
    </div>
  );
}

export default function WishlistCard({ item }: WishlistCardProps) {
  const addItem = useCartStore((s) => s.addItem);
  const cart = useCartStore((s) => s.cart);

  const product = item.product;
  const productId = Number(product.id) || 0;
  const slug = product.slug ?? '';
  const name = product.product_name ?? '';
  const sale = Number(product.sale_price ?? 0);
  const regular = Number(product.regular_price ?? 0);
  const price = sale > 0 ? sale : regular;
  const originalPrice = regular > price ? regular : price;
  const discount = Number(product.discount ?? 0);
  const image = wishlistImage(product.image);
  const productHref = `/product/${slug}`;
  const lineInCart = cart.items.find(
    (item) => item.id === productId && isCatalogCartLine(item),
  );
  const inStock = price > 0;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!inStock || !productId || lineInCart) return;
    addItem({
      id: productId,
      name,
      slug,
      qty: 1,
      image: product.image ?? '',
      product_color_id: 0,
      product_variant_id: 0,
      region_variant_id: 0,
      specification_id: 0,
      care_id: null,
      price,
      available_stock: 50,
    });
    toast.success('Added to cart');
  };

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-lg">
      <div className="relative">
        {discount > 0 && (
          <span className="absolute left-0 top-0 z-10 rounded-br-lg bg-primary px-2 py-1 text-[10px] font-bold text-white sm:text-xs">
            {discount}%
          </span>
        )}

        {productId > 0 && slug ? (
          <ProductWishlistToggle productId={productId} productSlug={slug} />
        ) : null}

        <Link href={productHref} className="block">
          <div className="relative aspect-square bg-gradient-to-b from-slate-50 to-white p-4">
            <Image
              src={image}
              alt={name}
              fill
              sizes="(max-width: 640px) 45vw, (max-width: 1024px) 25vw, 200px"
              className="object-contain p-2 transition-transform duration-300 group-hover:scale-105"
            />
          </div>
        </Link>
      </div>

      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <Link href={productHref}>
          <h3 className="line-clamp-2 min-h-[2.5rem] text-sm font-semibold leading-snug text-slate-900 transition-colors group-hover:text-primary">
            {name}
          </h3>
        </Link>

        <WishlistCardPrice price={price} originalPrice={originalPrice} />

        <div className="mt-auto flex gap-2 pt-3">
          <Button
            asChild
            variant="outline"
            size="sm"
            className="h-9 flex-1 rounded-full border-slate-200 text-xs font-semibold hover:border-primary hover:bg-blue-50 hover:text-primary"
          >
            <Link href={productHref}>
              <Eye className="h-3.5 w-3.5" />
              View
            </Link>
          </Button>
          {lineInCart ? (
            <AddedToCartButton className="h-9 flex-1" />
          ) : (
            <Button
              size="sm"
              disabled={!inStock}
              onClick={handleAddToCart}
              className={cn(
                'h-9 flex-1 rounded-full text-xs font-semibold shadow-sm',
                inStock
                  ? 'bg-primary hover:bg-primary/90'
                  : 'cursor-not-allowed bg-primary/50',
              )}
            >
              <ShoppingCart className="h-3.5 w-3.5" />
              {inStock ? 'Add to Cart' : 'Out of Stock'}
            </Button>
          )}
        </div>
      </div>
    </article>
  );
}
