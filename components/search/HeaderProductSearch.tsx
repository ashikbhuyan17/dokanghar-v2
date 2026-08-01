'use client';

import { Suspense } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import ProductSearchForm from '@/components/search/ProductSearchForm';

function HeaderProductSearchInner() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const onSearchPage = pathname === '/search';
  const query = onSearchPage ? (searchParams.get('q') ?? '').trim() : '';

  return (
    <ProductSearchForm
      variant="header"
      defaultQuery={query}
      resetNavigateTo={onSearchPage && query ? '/search' : undefined}
    />
  );
}

export default function HeaderProductSearch() {
  return (
    <Suspense
      fallback={
        <div
          className="h-10 w-full animate-pulse rounded-full bg-white/25 lg:h-11 lg:rounded-lg"
          aria-hidden
        />
      }
    >
      <HeaderProductSearchInner />
    </Suspense>
  );
}
