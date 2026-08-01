'use client';

import type { ReactNode } from 'react';
import { useTransition } from 'react';
import { useRouter } from 'next/navigation';
import {
  ChevronDown,
  Filter,
  Globe2,
  Package,
  Palette,
  Sparkles,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import {
  buildCatalogPageHref,
  hasActiveCatalogFilters,
  type ParsedCatalogParams,
} from '@/lib/catalog-utils';
import {
  catalogFilterOptionLabel,
  type CatalogFilters,
} from '@/lib/catalog';
import { cn } from '@/lib/utils';

type Props = {
  pathname: string;
  params: ParsedCatalogParams;
  filters: CatalogFilters;
  className?: string;
  hideMobileTrigger?: boolean;
};

function FilterSection({
  title,
  icon: Icon,
  defaultOpen = true,
  children,
}: {
  title: string;
  icon?: React.ComponentType<{ className?: string }>;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  return (
    <details className="group border-b border-slate-100 last:border-b-0" open={defaultOpen}>
      <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3.5 transition-colors hover:bg-slate-50/80 [&::-webkit-details-marker]:hidden">
        <span className="flex items-center gap-2 text-sm font-semibold text-slate-900">
          {Icon ? <Icon className="h-4 w-4 text-primary" /> : null}
          {title}
        </span>
        <ChevronDown className="h-4 w-4 text-slate-400 transition-transform duration-200 group-open:rotate-180" />
      </summary>
      <div className="px-4 pb-4">{children}</div>
    </details>
  );
}

function SidebarPanel({
  params,
  filters,
  pending,
  onApply,
  onClear,
}: {
  params: ParsedCatalogParams;
  filters: CatalogFilters;
  pending: boolean;
  onApply: (overrides: Partial<ParsedCatalogParams>) => void;
  onClear: () => void;
}) {
  const toggleId = (
    field: 'color_ids' | 'region_variant_ids' | 'specification_ids',
    id: string,
  ) => {
    const current = params[field];
    const next = current.includes(id)
      ? current.filter((value) => value !== id)
      : [...current, id];
    onApply({ [field]: next, page: 1 });
  };

  const availabilityOptions = filters.availability.length
    ? filters.availability
    : [
        { id: 'in_stock', name: 'In-Stock', key: 'in_stock' },
        { id: 'pre_order', name: 'Pre-Order', key: 'pre_order' },
      ];

  return (
    <div>
      <FilterSection title="Availability" icon={Package}>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={pending}
            onClick={() => onApply({ availability: '', page: 1 })}
            className={cn(
              'rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all',
              !params.availability
                ? 'bg-slate-900 text-white shadow-sm'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200',
            )}
          >
            All
          </button>
          {availabilityOptions.map((option) => {
            const value = (option.key ?? option.id) as ParsedCatalogParams['availability'];
            const active = params.availability === value;
            return (
              <button
                key={option.id}
                type="button"
                disabled={pending}
                onClick={() =>
                  onApply({
                    availability: active ? '' : value,
                    page: 1,
                  })
                }
                className={cn(
                  'rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all',
                  active
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200',
                )}
              >
                {catalogFilterOptionLabel(option, 'Availability')}
              </button>
            );
          })}
        </div>
      </FilterSection>

      {filters.colors.length > 0 ? (
        <FilterSection title="Colors" icon={Palette}>
          <div className="max-h-52 space-y-2 overflow-y-auto pr-1">
            {filters.colors.map((option) => {
              const checked = params.color_ids.includes(option.id);
              return (
                <label
                  key={option.id}
                  className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-700"
                >
                  <Checkbox
                    checked={checked}
                    disabled={pending}
                    onCheckedChange={() => toggleId('color_ids', option.id)}
                  />
                  <span>{catalogFilterOptionLabel(option, 'Color')}</span>
                </label>
              );
            })}
          </div>
        </FilterSection>
      ) : null}

      {filters.region_variants.length > 0 ? (
        <FilterSection title="Region / Variant" icon={Globe2}>
          <div className="max-h-52 space-y-2 overflow-y-auto pr-1">
            {filters.region_variants.map((option) => {
              const checked = params.region_variant_ids.includes(option.id);
              return (
                <label
                  key={option.id}
                  className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-700"
                >
                  <Checkbox
                    checked={checked}
                    disabled={pending}
                    onCheckedChange={() =>
                      toggleId('region_variant_ids', option.id)
                    }
                  />
                  <span>{catalogFilterOptionLabel(option, 'Variant')}</span>
                </label>
              );
            })}
          </div>
        </FilterSection>
      ) : null}

      {filters.specifications.length > 0 ? (
        <FilterSection title="Storage / Spec" icon={Sparkles}>
          <div className="max-h-52 space-y-2 overflow-y-auto pr-1">
            {filters.specifications.map((option) => {
              const checked = params.specification_ids.includes(option.id);
              return (
                <label
                  key={option.id}
                  className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-700"
                >
                  <Checkbox
                    checked={checked}
                    disabled={pending}
                    onCheckedChange={() =>
                      toggleId('specification_ids', option.id)
                    }
                  />
                  <span>{catalogFilterOptionLabel(option, 'Spec')}</span>
                </label>
              );
            })}
          </div>
        </FilterSection>
      ) : null}

      {hasActiveCatalogFilters(params) ? (
        <div className="p-4">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={pending}
            onClick={onClear}
            className="h-9 w-full gap-1.5 rounded-xl border-slate-200 text-slate-600 hover:border-red-200 hover:bg-red-50 hover:text-red-600"
          >
            <X className="h-3.5 w-3.5" />
            Clear all filters
          </Button>
        </div>
      ) : null}
    </div>
  );
}

function activeFilterCount(params: ParsedCatalogParams): number {
  return (
    (params.availability ? 1 : 0) +
    params.color_ids.length +
    params.region_variant_ids.length +
    params.specification_ids.length
  );
}

function useCatalogFilterNavigation(
  pathname: string,
  params: ParsedCatalogParams,
) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const navigate = (overrides: Partial<ParsedCatalogParams>) => {
    const href = buildCatalogPageHref(pathname, params, overrides);
    startTransition(() => {
      router.replace(href, { scroll: false });
    });
  };

  const clearAll = () => {
    navigate({
      availability: '',
      color_ids: [],
      region_variant_ids: [],
      specification_ids: [],
      page: 1,
    });
  };

  return { pending, navigate, clearAll };
}

export function CatalogFilterSheet({
  pathname,
  params,
  filters,
  trigger,
}: {
  pathname: string;
  params: ParsedCatalogParams;
  filters: CatalogFilters;
  trigger: ReactNode;
}) {
  const { pending, navigate, clearAll } = useCatalogFilterNavigation(
    pathname,
    params,
  );

  const panel = (
    <SidebarPanel
      params={params}
      filters={filters}
      pending={pending}
      onApply={navigate}
      onClear={clearAll}
    />
  );

  return (
    <Sheet>
      <SheetTrigger asChild>{trigger}</SheetTrigger>
      <SheetContent
        side="left"
        className="w-[min(100%,22rem)] overflow-y-auto p-0"
      >
        <SheetHeader className="border-b border-slate-100 px-4 py-4 text-left">
          <SheetTitle className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-primary" />
            Filters
          </SheetTitle>
        </SheetHeader>
        <div className="py-2">{panel}</div>
      </SheetContent>
    </Sheet>
  );
}

export default function CatalogSidebar({
  pathname,
  params,
  filters,
  className,
  hideMobileTrigger = false,
}: Props) {
  const { pending, navigate, clearAll } = useCatalogFilterNavigation(
    pathname,
    params,
  );
  const filterCount = activeFilterCount(params);

  const panel = (
    <SidebarPanel
      params={params}
      filters={filters}
      pending={pending}
      onApply={navigate}
      onClear={clearAll}
    />
  );

  const filterCard = (
    <div
      className={cn(
        'overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm',
        pending && 'pointer-events-none opacity-70',
        className,
      )}
    >
      <div className="flex items-center gap-2 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white px-4 py-3.5">
        <Filter className="h-4 w-4 text-primary" />
        <h2 className="text-sm font-bold text-slate-900">Filters</h2>
        {filterCount > 0 ? (
          <span className="ml-auto rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold text-primary-foreground">
            {filterCount}
          </span>
        ) : null}
      </div>
      {panel}
    </div>
  );

  return (
    <>
      <aside className="hidden w-[17.5rem] shrink-0 lg:block">
        <div className="sticky top-24">{filterCard}</div>
      </aside>

      {!hideMobileTrigger ? (
        <div className="lg:hidden">
          <CatalogFilterSheet
            pathname={pathname}
            params={params}
            filters={filters}
            trigger={
              <Button
                type="button"
                variant="outline"
                className="h-10 w-full gap-2 rounded-xl border-slate-200 bg-white shadow-sm sm:w-auto"
              >
                <Filter className="h-4 w-4 text-primary" />
                <span className="font-semibold">Filters</span>
                {filterCount > 0 ? (
                  <span className="rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold text-primary-foreground">
                    {filterCount}
                  </span>
                ) : null}
              </Button>
            }
          />
        </div>
      ) : null}
    </>
  );
}
