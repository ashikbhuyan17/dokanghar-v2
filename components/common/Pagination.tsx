import type { ReactNode } from 'react';
import Link from 'next/link';
import { Slot } from '@radix-ui/react-slot';
import { ChevronLeft, ChevronRight, MoreHorizontal } from 'lucide-react';
import { buttonVariants, type ButtonProps } from '@/components/ui/button';
import { getPaginationPages } from '@/lib/pagination-utils';
import { cn } from '@/lib/utils';

type Props = {
  currentPage: number;
  lastPage: number;
  getPageHref: (page: number) => string;
  className?: string;
  ariaLabel?: string;
};

function PaginationNav({ className, ...props }: React.ComponentProps<'nav'>) {
  return (
    <nav
      role="navigation"
      aria-label="pagination"
      className={cn('mx-auto flex w-full', className)}
      {...props}
    />
  );
}

function PaginationContent({
  className,
  ...props
}: React.ComponentProps<'ul'>) {
  return (
    <ul
      className={cn('flex flex-row flex-wrap items-center gap-1', className)}
      {...props}
    />
  );
}

function PaginationItem({ className, ...props }: React.ComponentProps<'li'>) {
  return <li className={cn('', className)} {...props} />;
}

type PaginationLinkProps = {
  isActive?: boolean;
  asChild?: boolean;
} & Pick<ButtonProps, 'size'> &
  React.ComponentProps<'a'>;

function PaginationLink({
  className,
  isActive,
  size = 'icon',
  asChild = false,
  ...props
}: PaginationLinkProps) {
  const Comp = asChild ? Slot : 'a';

  return (
    <Comp
      aria-current={isActive ? 'page' : undefined}
      className={cn(
        buttonVariants({
          variant: isActive ? 'default' : 'outline',
          size,
        }),
        className,
      )}
      {...props}
    />
  );
}

function PaginationEllipsis({
  className,
  ...props
}: React.ComponentProps<'span'>) {
  return (
    <span
      aria-hidden
      className={cn('flex h-9 w-9 items-center justify-center', className)}
      {...props}
    >
      <MoreHorizontal className="h-4 w-4" />
      <span className="sr-only">More pages</span>
    </span>
  );
}

function DisabledNavButton({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      aria-disabled="true"
      className={cn(
        buttonVariants({ variant: 'outline', size: 'default' }),
        'pointer-events-none gap-1 opacity-50',
        className,
      )}
    >
      {children}
    </span>
  );
}

export default function Pagination({
  currentPage,
  lastPage,
  getPageHref,
  className,
  ariaLabel = 'Pagination',
}: Props) {
  if (lastPage <= 1) return null;

  const pages = getPaginationPages(currentPage, lastPage);

  return (
    <PaginationNav
      aria-label={ariaLabel}
      className={cn('mt-6 justify-center', className)}
    >
      <PaginationContent>
        <PaginationItem>
          {currentPage > 1 ? (
            <PaginationLink asChild size="default" className="gap-1 pl-2.5">
              <Link
                href={getPageHref(currentPage - 1)}
                scroll={false}
                aria-label="Go to previous page"
              >
                <ChevronLeft className="h-4 w-4" />
                <span>Prev</span>
              </Link>
            </PaginationLink>
          ) : (
            <DisabledNavButton className="pl-2.5">
              <ChevronLeft className="h-4 w-4" />
              <span>Prev</span>
            </DisabledNavButton>
          )}
        </PaginationItem>

        {pages.map((page, index) =>
          page === 'ellipsis' ? (
            <PaginationItem key={`ellipsis-${index}`}>
              <PaginationEllipsis />
            </PaginationItem>
          ) : (
            <PaginationItem key={page}>
              <PaginationLink asChild isActive={page === currentPage}>
                <Link
                  href={getPageHref(page)}
                  scroll={false}
                  aria-label={`Go to page ${page}`}
                >
                  {page}
                </Link>
              </PaginationLink>
            </PaginationItem>
          ),
        )}

        <PaginationItem>
          {currentPage < lastPage ? (
            <PaginationLink asChild size="default" className="gap-1 pr-2.5">
              <Link
                href={getPageHref(currentPage + 1)}
                scroll={false}
                aria-label="Go to next page"
              >
                <span>Next</span>
                <ChevronRight className="h-4 w-4" />
              </Link>
            </PaginationLink>
          ) : (
            <DisabledNavButton className="pr-2.5">
              <span>Next</span>
              <ChevronRight className="h-4 w-4" />
            </DisabledNavButton>
          )}
        </PaginationItem>
      </PaginationContent>
    </PaginationNav>
  );
}
