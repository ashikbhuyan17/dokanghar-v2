'use client';

import CategorySidebar from '@/components/common/CategorySidebar';
import type { CategoryMenuItem } from '@/fetch/buildCategoryMenu';

type Props = {
  categories: CategoryMenuItem[];
  className?: string;
  onNavigate?: () => void;
};

/** Shared mobile category UI — bottom nav drawer, header menu & footer */
export default function MobileCategoryMenu({
  categories,
  className,
  onNavigate,
}: Props) {
  if (categories.length === 0) return null;

  return (
    <CategorySidebar
      isCollapsible
      embedded
      categories={categories}
      className={className}
      linkCategoryNameToSlug
      onNavigate={onNavigate}
    />
  );
}
