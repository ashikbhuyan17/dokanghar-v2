'use client';

import { Filter, LayoutGrid } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { CatalogFilterSheet } from '@/components/category/CatalogSidebar';
import type { CatalogFilters } from '@/lib/catalog';
import type { ParsedCatalogParams } from '@/lib/catalog-utils';
import { cn } from '@/lib/utils';

function filterCount(params: ParsedCatalogParams): number {
  return (
    (params.availability ? 1 : 0) +
    params.color_ids.length +
    params.region_variant_ids.length +
    params.specification_ids.length
  );
}

const pillClass =
  'inline-flex min-h-[2.625rem] items-center justify-center gap-1.5 rounded-md border border-slate-200/90 bg-white px-3 py-2 text-xs font-semibold text-slate-800 shadow-sm ring-1 ring-slate-200/50 transition-colors sm:text-sm';

type Props = {
  title: string;
  pathname: string;
  params: ParsedCatalogParams;
  filters: CatalogFilters;
};

export default function CatalogMobileToolbar({
  title,
  pathname,
  params,
  filters,
}: Props) {
  const count = filterCount(params);

  return (
    <div className="mb-3 flex gap-2 lg:hidden">
      <div
        className={cn(
          pillClass,
          'min-w-0 flex-1 border-primary/20 bg-gradient-to-r from-primary/[0.06] to-white text-left',
        )}
        aria-current="page"
      >
        <LayoutGrid className="h-4 w-4 shrink-0 text-primary" aria-hidden />
        <span className="truncate">
          Products of {title}
        </span>
      </div>

      <CatalogFilterSheet
        pathname={pathname}
        params={params}
        filters={filters}
        trigger={
          <Button
            type="button"
            variant="outline"
            className={cn(
              pillClass,
              'h-auto min-w-[30%] shrink-0 flex-none justify-center px-2.5 sm:px-3 hover:border-primary/35 hover:bg-slate-50',
            )}
          >
            <Filter className="h-4 w-4 shrink-0 text-primary" aria-hidden />
            Filter
            {count > 0 ? (
              <span className="rounded-full bg-primary px-1.5 py-0.5 text-[10px] font-bold leading-none text-primary-foreground">
                {count}
              </span>
            ) : null}
          </Button>
        }
      />
    </div>
  );
}
