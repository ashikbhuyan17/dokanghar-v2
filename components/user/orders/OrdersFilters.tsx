'use client';

import { useEffect, useMemo, useState, useTransition } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Search, X } from 'lucide-react';
import Select from '@/components/common/Select';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  buildOrdersHref,
  statusDisplayName,
  statusToFilterValue,
  type OrderStatusOption,
} from '@/lib/order-utils';

type Props = {
  statuses: OrderStatusOption[];
};

export default function OrdersFilters({ statuses }: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [, startTransition] = useTransition();

  const keyword = searchParams.get('keyword')?.trim() ?? '';
  const filter = searchParams.get('filter')?.trim() || 'all';

  const [searchValue, setSearchValue] = useState(keyword);

  const statusValues = useMemo(
    () =>
      new Set([
        'all',
        ...statuses
          .map((s) => statusToFilterValue(s))
          .filter((value) => value.trim()),
      ]),
    [statuses],
  );

  const selectValue = statusValues.has(filter) ? filter : 'all';

  useEffect(() => {
    setSearchValue(keyword);
  }, [keyword]);

  useEffect(() => {
    const next = searchValue.trim();
    if (next === keyword) return;

    const t = setTimeout(() => {
      startTransition(() => {
        router.replace(buildOrdersHref({ keyword: next, filter, page: 1 }), {
          scroll: false,
        });
      });
    }, 400);

    return () => clearTimeout(t);
  }, [searchValue, keyword, filter, router]);

  const hasActiveFilters = Boolean(keyword) || filter !== 'all';

  const navigate = (href: string) => {
    startTransition(() => {
      router.replace(href, { scroll: false });
    });
  };

  const handleClear = () => {
    setSearchValue('');
    navigate('/user/orders');
  };

  return (
    <div className="mb-4 grid w-full grid-cols-[minmax(0,7fr)_minmax(0,3fr)] items-center gap-2">
      <div className="relative min-w-0">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <Input
          placeholder="Search order no..."
          value={searchValue}
          onChange={(e) => setSearchValue(e.target.value)}
          className="h-9 w-full rounded-lg border-slate-200 pl-9 pr-9 text-sm focus-visible:ring-primary"
        />
        {hasActiveFilters ? (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="absolute right-0 top-0 h-9 w-9 text-slate-400 hover:text-slate-700"
            onClick={handleClear}
            aria-label="Clear filters"
          >
            <X className="h-4 w-4" />
          </Button>
        ) : null}
      </div>

      <div className="min-w-0 w-full max-w-full">
        <Select
          value={selectValue}
          onValueChange={(next) => {
            navigate(buildOrdersHref({ filter: next, keyword, page: 1 }));
          }}
          placeholder="All"
          options={[
            { value: 'all', label: 'All' },
            ...statuses.flatMap((s) => {
              const value = statusToFilterValue(s);
              if (!value) return [];
              return [{ value, label: statusDisplayName(s) }];
            }),
          ]}
          triggerClassName="rounded-lg border-slate-200 text-sm"
        />
      </div>
    </div>
  );
}
