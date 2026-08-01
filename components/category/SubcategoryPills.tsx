'use client';

import Link from 'next/link';
import { cn } from '@/lib/utils';
import {
  buildCatalogPageHref,
  type ParsedCatalogParams,
} from '@/lib/catalog-utils';
import { resolveApiImage } from '@/lib/home-banners';
import type { CatalogSubcategory } from '@/lib/catalog';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

type Props = {
  categorySlug: string;
  subcategories: CatalogSubcategory[];
  activeSubSlug?: string;
  params: ParsedCatalogParams;
};

function pillClass(active: boolean) {
  return cn(
    'inline-flex shrink-0 items-center gap-1.5 rounded-md border px-2 py-1 text-xs font-semibold whitespace-nowrap transition-colors sm:text-sm',
    active
      ? 'border-primary bg-primary text-primary-foreground shadow-sm'
      : 'border-slate-200 bg-white text-slate-700 hover:border-primary/40 hover:bg-primary/5 hover:text-primary',
  );
}

function SubcategoryAvatar({
  label,
  image,
  active,
}: {
  label: string;
  image?: string | null;
  active?: boolean;
}) {
  const imageSrc = resolveApiImage(image);
  const initial = label.trim().charAt(0).toUpperCase() || '?';

  return (
    <Avatar
      className={cn(
        'h-6 w-6 border',
        active ? 'border-primary-foreground/30' : 'border-slate-200',
      )}
    >
      {imageSrc ? (
        <AvatarImage src={imageSrc} alt={label} className="object-cover" />
      ) : null}
      <AvatarFallback
        className={cn(
          'text-[10px] font-bold',
          active
            ? 'bg-primary-foreground/15 text-primary-foreground'
            : 'bg-slate-100 text-slate-600',
        )}
      >
        {initial}
      </AvatarFallback>
    </Avatar>
  );
}

function SubcategoryPill({
  href,
  active,
  label,
  image,
  showAvatar = true,
}: {
  href?: string;
  active: boolean;
  label: string;
  image?: string | null;
  showAvatar?: boolean;
}) {
  const content = (
    <>
      {showAvatar ? (
        <SubcategoryAvatar label={label} image={image} active={active} />
      ) : null}
      <span>{label}</span>
    </>
  );

  if (active) {
    return (
      <span aria-current="page" className={pillClass(true)}>
        {content}
      </span>
    );
  }

  if (!href) return null;

  return (
    <Link prefetch href={href} scroll={false} className={pillClass(false)}>
      {content}
    </Link>
  );
}

export default function SubcategoryPills({
  categorySlug,
  subcategories,
  activeSubSlug,
  params,
}: Props) {
  if (!subcategories.length) return null;

  const categoryPath = `/categories/${categorySlug}`;
  const allActive = !activeSubSlug;

  return (
    <div className="space-y-2">
      <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
        Subcategories
      </p>
      <nav
        aria-label="Subcategories"
        className="flex gap-1.5 overflow-x-auto py-0.5 scrollbar-hide"
      >
        <SubcategoryPill
          active={allActive}
          label="All"
          showAvatar={false}
          href={
            allActive
              ? undefined
              : buildCatalogPageHref(categoryPath, params, { page: 1 })
          }
        />
        {subcategories.map((sub) => {
          const slug = sub.slug ?? '';
          if (!slug) return null;
          const label = sub.name ?? sub.title ?? slug;
          const active = activeSubSlug === slug;

          return (
            <SubcategoryPill
              key={slug}
              active={active}
              label={label}
              image={sub.image}
              href={
                active
                  ? undefined
                  : buildCatalogPageHref(`${categoryPath}/${slug}`, params, {
                      page: 1,
                    })
              }
            />
          );
        })}
      </nav>
    </div>
  );
}
