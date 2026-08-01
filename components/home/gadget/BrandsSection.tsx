'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useMemo } from 'react';
import Autoplay from 'embla-carousel-autoplay';
import { ArrowRight } from 'lucide-react';
import type { BrandItem } from '@/lib/brands';
import PartnerLogo from '@/public/partner_logo.webp';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';

type Props = {
  brands: BrandItem[];
};

const navButtonClass =
  'static h-8 w-8 translate-y-0 rounded-full border-slate-200 bg-white text-slate-600 shadow-sm transition hover:border-primary hover:bg-primary hover:text-white disabled:opacity-40 sm:h-9 sm:w-9';

export default function BrandsSection({ brands }: Props) {
  const plugins = useMemo(
    () => [Autoplay({ delay: 2500, stopOnInteraction: false })],
    [],
  );

  if (brands.length === 0) return null;

  return (
    <section
      className="px-2.5 sm:px-4 lg:px-6"
      aria-labelledby="shop-brands-heading"
    >
      <Carousel
        opts={{ align: 'start', dragFree: true, loop: brands.length > 4 }}
        plugins={plugins}
        className="w-full"
      >
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3 sm:mb-5 sm:gap-4">
          <div className="min-w-0">
            <h2
              id="shop-brands-heading"
              className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl md:text-2xl"
            >
              Shop by Brands
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <CarouselPrevious className={navButtonClass} />
            <CarouselNext className={navButtonClass} />
            <Link
              href="/brands"
              className="inline-flex shrink-0 items-center gap-1 rounded-full bg-primary px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-white shadow-sm transition hover:bg-primary/90 sm:px-4 sm:text-xs"
            >
              See all
              <ArrowRight className="h-3.5 w-3.5" aria-hidden />
            </Link>
          </div>
        </div>

        <CarouselContent className="-ml-2 sm:-ml-3">
          {brands.map((brand) => (
            <CarouselItem
              key={brand.id}
              className="basis-1/3 pl-2 sm:basis-1/4 sm:pl-3 md:basis-1/5 lg:basis-1/6 xl:basis-[12.5%]"
            >
              <Link
                href={`/brands/${encodeURIComponent(brand.slug)}`}
                className="group flex flex-col items-center gap-2 rounded-xl p-1.5 transition sm:gap-2.5 sm:p-2"
              >
                <span className="relative flex aspect-square w-full items-center justify-center overflow-hidden rounded-full border border-slate-200/90 bg-white p-3 shadow-sm transition-all duration-300 group-hover:-translate-y-1 group-hover:border-primary/40 group-hover:shadow-[0_10px_24px_rgba(37,99,235,0.16)] sm:p-4">
                  <Image
                    src={brand.image || PartnerLogo}
                    alt={brand.title}
                    width={120}
                    height={120}
                    className="max-h-full max-w-full object-contain transition-transform duration-300 group-hover:scale-110"
                  />
                </span>
                <span className="line-clamp-1 w-full text-center text-[11px] font-semibold text-slate-700 transition-colors duration-300 group-hover:text-primary sm:text-xs">
                  {brand.title}
                </span>
              </Link>
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>
    </section>
  );
}
