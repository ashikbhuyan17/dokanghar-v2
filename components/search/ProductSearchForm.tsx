'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { buildSearchPageUrl } from '@/lib/search';

type Props = {
  defaultQuery?: string;
  variant?: 'header' | 'page';
  /** Page layout: stacked (landing) or inline pill (results toolbar). */
  layout?: 'stacked' | 'inline';
  className?: string;
  autoFocus?: boolean;
  /** When the field is cleared, navigate here (e.g. `/search` to drop `?q=`). */
  resetNavigateTo?: string;
};

export default function ProductSearchForm({
  defaultQuery = '',
  variant = 'header',
  layout = 'stacked',
  className,
  autoFocus = false,
  resetNavigateTo,
}: Props) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState(defaultQuery);

  useEffect(() => {
    setValue(defaultQuery);
  }, [defaultQuery]);

  const handleValueChange = useCallback(
    (next: string) => {
      setValue(next);
      if (!next.trim() && resetNavigateTo) {
        router.replace(resetNavigateTo);
      }
    },
    [resetNavigateTo, router],
  );

  const submit = () => {
    const trimmed = value.trim();
    if (!trimmed) {
      router.push(resetNavigateTo ?? '/search');
      return;
    }
    router.push(buildSearchPageUrl(trimmed));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submit();
  };

  const inputHandlers = {
    value,
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
      handleValueChange(e.target.value);
    },
    onInput: (e: React.FormEvent<HTMLInputElement>) => {
      handleValueChange(e.currentTarget.value);
    },
    onSearch: (e: React.FormEvent<HTMLInputElement>) => {
      handleValueChange(e.currentTarget.value);
    },
  };

  if (variant === 'page') {
    const inputId =
      layout === 'inline' ? 'page-product-search-inline' : 'page-product-search';

    if (layout === 'inline') {
      return (
        <form
          onSubmit={handleSubmit}
          className={cn('w-full', className)}
          role="search"
        >
          <label className="sr-only" htmlFor={inputId}>
            Refine search
          </label>
          <div
            className={cn(
              'flex w-full items-center gap-1 overflow-hidden rounded-full border border-border/80 bg-white p-1 shadow-sm',
              'ring-1 ring-black/[0.04] transition-shadow focus-within:border-primary/30 focus-within:ring-2 focus-within:ring-primary/20',
            )}
          >
            <span
              className="pointer-events-none flex shrink-0 items-center pl-3 text-primary"
              aria-hidden
            >
              <Search className="h-4 w-4" strokeWidth={2.25} />
            </span>
            <Input
              ref={inputRef}
              id={inputId}
              type="search"
              enterKeyHint="search"
              autoComplete="off"
              placeholder="Refine your search…"
              className="h-11 min-w-0 flex-1 border-0 bg-transparent px-2 py-0 text-base shadow-none focus-visible:ring-0 focus-visible:ring-offset-0 sm:h-12"
              {...inputHandlers}
            />
            <button
              type="submit"
              className="inline-flex h-10 shrink-0 items-center justify-center rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors duration-200 hover:bg-[#267322] sm:h-11 sm:px-6"
            >
              Search
            </button>
          </div>
        </form>
      );
    }

    return (
      <form
        onSubmit={handleSubmit}
        className={cn('w-full max-w-3xl', className)}
        role="search"
      >
        <label className="sr-only" htmlFor={inputId}>
          Search products
        </label>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-stretch">
          <div className="relative min-w-0 flex-1">
            <Search
              className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground"
              aria-hidden
            />
            <Input
              ref={inputRef}
              id={inputId}
              type="search"
              enterKeyHint="search"
              autoComplete="off"
              autoFocus={autoFocus}
              placeholder="Search groceries, brands, deals…"
              className="h-12 rounded-xl border-border bg-white pl-12 pr-4 text-base shadow-sm focus-visible:ring-primary/30 sm:h-14 sm:text-lg"
              {...inputHandlers}
            />
          </div>
          <button
            type="submit"
            className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-sm transition-colors duration-200 hover:bg-[#267322] sm:h-14 sm:min-w-[8.5rem] sm:text-base"
          >
            <Search className="h-5 w-5" aria-hidden />
            Search
          </button>
        </div>
      </form>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={cn('relative block w-full', className)}
      role="search"
    >
      <label className="sr-only" htmlFor="header-product-search">
        Search products
      </label>
      <div
        className={cn(
          'group flex w-full items-center gap-1 overflow-hidden p-1 lg:gap-0 lg:p-0',
          'h-10 rounded-full border border-white/25 bg-white/95 shadow-[0_4px_20px_-6px_rgba(0,0,0,0.18)] backdrop-blur-md sm:h-[2.625rem]',
          'ring-1 ring-black/[0.04] transition-all duration-200',
          'focus-within:border-white/50 focus-within:bg-white focus-within:shadow-[0_8px_28px_-8px_rgba(0,0,0,0.2)] focus-within:ring-2 focus-within:ring-white/40',
          'lg:h-11 lg:rounded-lg lg:border-0 lg:bg-white lg:shadow-sm lg:backdrop-blur-none',
          'lg:focus-within:border-0 lg:focus-within:ring-0 lg:focus-within:shadow-md',
        )}
      >
        <span
          className="pointer-events-none flex shrink-0 items-center pl-2 text-primary lg:pl-3 lg:text-gray-400"
          aria-hidden
        >
          <Search className="h-3.5 w-3.5 lg:h-4 lg:w-4" strokeWidth={2.25} />
        </span>
        <Input
          ref={inputRef}
          id="header-product-search"
          type="search"
          enterKeyHint="search"
          autoComplete="off"
          placeholder="Search phones, gadgets, deals…"
          className="h-8 min-w-0 flex-1 border-0 bg-transparent px-1.5 py-0 text-[13px] text-gray-900 shadow-none placeholder:text-gray-400 focus-visible:ring-0 focus-visible:ring-offset-0 sm:h-9 sm:px-2 sm:text-sm lg:h-full lg:px-2 lg:text-[14px]"
          {...inputHandlers}
        />
        <button
          type="submit"
          title="Search"
          aria-label="Search products"
          className={cn(
            'inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-full px-3.5 text-[11px] font-semibold tracking-tight text-white shadow-sm ring-1 ring-primary/25 transition-all hover:shadow-md active:scale-[0.98] sm:h-9 sm:px-4 sm:text-xs',
            'bg-primary hover:bg-primary/90',
            'lg:h-full lg:min-w-[3.25rem] lg:rounded-none lg:px-4 lg:font-normal lg:shadow-none lg:ring-0 lg:active:scale-100 lg:bg-secondary lg:hover:bg-secondary/90',
          )}
        >
          <span className="lg:hidden">Search</span>
          <Search
            className="hidden h-4 w-4 text-white lg:block lg:h-[1.125rem] lg:w-[1.125rem]"
            strokeWidth={2.25}
            aria-hidden
          />
        </button>
      </div>
    </form>
  );
}
