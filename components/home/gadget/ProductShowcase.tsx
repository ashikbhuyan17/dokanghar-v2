'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import ProductCard from '@/components/common/ProductCard';
import type { HomeProduct } from '@/lib/home-demo-data';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';

type ProductShowcaseProps = {
  id: string;
  title: string;
  subtitle?: string;
  products: HomeProduct[];
  seeAllHref?: string;
  className?: string;
  layout?: 'slider' | 'grid';
};

const arrowClass =
  'top-1/2 z-10 h-9 w-9 -translate-y-1/2 rounded-full border border-slate-200 bg-white/95 text-slate-700 shadow-md backdrop-blur-sm hover:bg-primary hover:text-white disabled:pointer-events-none disabled:opacity-0 sm:h-10 sm:w-10';

function SectionHeader({
  id,
  title,
  subtitle,
  seeAllHref,
}: {
  id: string;
  title: string;
  subtitle?: string;
  seeAllHref: string;
}) {
  return (
    <div className="mb-2.5 flex items-end justify-between gap-4 md:mb-5">
      <div className="min-w-0">
        <h2
          id={`${id}-heading`}
          className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl"
        >
          {title}
        </h2>
        {subtitle ? (
          <p className="text-sm text-slate-500 md:mt-1">{subtitle}</p>
        ) : null}
      </div>

      <Link
        href={seeAllHref}
        className="inline-flex shrink-0 items-center gap-1 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-primary shadow-sm transition hover:border-primary hover:bg-blue-50 sm:px-4 sm:text-sm"
      >
        See all
        <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
      </Link>
    </div>
  );
}

export default function ProductShowcase({
  id,
  title,
  subtitle,
  products,
  seeAllHref = '#',
  className,
  layout = 'slider',
}: ProductShowcaseProps) {
  if (layout === 'grid') {
    return (
      <section id={id} className={className} aria-labelledby={`${id}-heading`}>
        <SectionHeader
          id={id}
          title={title}
          subtitle={subtitle}
          seeAllHref={seeAllHref}
        />
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 lg:grid-cols-4 lg:gap-4 xl:grid-cols-5">
          {products.map((product, index) => (
            <ProductCard
              key={`${id}-${product.id}-${index}`}
              product={product}
            />
          ))}
        </div>
      </section>
    );
  }

  return (
    <section id={id} className={className} aria-labelledby={`${id}-heading`}>
      <Carousel
        opts={{
          align: 'start',
          dragFree: true,
        }}
        className="w-full"
      >
        <SectionHeader
          id={id}
          title={title}
          subtitle={subtitle}
          seeAllHref={seeAllHref}
        />

        <div className="relative px-1 sm:px-2">
          <CarouselPrevious className={`${arrowClass} left-0 sm:left-1`} />
          <CarouselContent className="-ml-3 sm:-ml-4">
            {products.map((product, index) => (
              <CarouselItem
                key={`${id}-${product.id}-${index}`}
                className="basis-[48%] pl-2.5 sm:pl-4 md:basis-[38%] lg:basis-[28%] xl:basis-[22%] 2xl:basis-[18%]"
              >
                <ProductCard product={product} />
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselNext className={`${arrowClass} right-0 sm:right-1`} />
        </div>
      </Carousel>
    </section>
  );
}
