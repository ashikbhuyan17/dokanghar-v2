'use client';

import { Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

type Props = {
  className?: string;
};

export default function AddedToCartButton({ className }: Props) {
  return (
    <Button
      type="button"
      size="sm"
      disabled
      className={cn(
        'inline-flex h-7 min-h-0 w-full shrink-0 items-center justify-center gap-1 whitespace-nowrap rounded-md border border-emerald-200/90 bg-emerald-50/90 py-0 px-2 text-[10px] font-medium leading-none text-emerald-800 opacity-100 disabled:opacity-100 sm:text-[11px] md:h-8 md:flex-1 md:min-w-0 md:text-xs',
        className,
      )}
    >
      <Check
        className="hidden h-3 w-3 shrink-0 xl:block xl:h-3.5 xl:w-3.5"
        aria-hidden
      />
      <span className="truncate">Added</span>
    </Button>
  );
}
