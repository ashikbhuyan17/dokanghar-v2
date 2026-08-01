import Link from 'next/link';
import type { CartItem } from '@/lib/cart-types';
import { resolveCartItemSlug } from '@/lib/cart-item-mappers';
import { cn } from '@/lib/utils';

type Props = {
  item: CartItem;
  className?: string;
};

export function getCartItemProductHref(item: CartItem): string | null {
  const slug = resolveCartItemSlug(item);
  return slug ? `/product/${encodeURIComponent(slug)}` : null;
}

export default function CartItemName({ item, className }: Props) {
  const href = getCartItemProductHref(item);

  if (href) {
    return (
      <Link
        href={href}
        prefetch
        className={cn(
          'cursor-pointer whitespace-pre-line underline-offset-2 transition-colors hover:text-primary hover:underline',
          className,
        )}
      >
        {item.name}
      </Link>
    );
  }

  return (
    <p className={cn('whitespace-pre-line', className)}>{item.name}</p>
  );
}
