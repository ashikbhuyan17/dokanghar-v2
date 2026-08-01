'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ArrowRight, Flame } from 'lucide-react';
import ProductCard from '@/components/common/ProductCard';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';
import type { HomeProduct } from '@/lib/home-demo-data';

const arrowClass =
  'top-1/2 z-10 h-9 w-9 -translate-y-1/2 rounded-full border border-slate-200 bg-white/95 text-slate-700 shadow-md backdrop-blur-sm hover:bg-primary hover:text-white disabled:pointer-events-none disabled:opacity-0 sm:h-10 sm:w-10';

type Props = {
  products: HomeProduct[];
};

function getTimeLeft(target: Date) {
  const diff = Math.max(0, target.getTime() - Date.now());
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { days, hours, minutes, seconds };
}

function TimeBlock({ value, label }: { value: number; label: string }) {
  return (
    <div className="flex min-w-[3.25rem] flex-col items-center justify-center rounded-lg bg-slate-900 px-2 py-1.5 text-white sm:min-w-[3.75rem] sm:px-2.5 sm:py-2">
      <span className="text-sm font-bold tabular-nums leading-none sm:text-base">
        {String(value).padStart(2, '0')}
      </span>
      <span className="mt-1 text-[9px] font-medium uppercase tracking-wide text-white/70 sm:text-[10px]">
        {label}
      </span>
    </div>
  );
}

export default function FlashSaleSection({ products }: Props) {
  const [endDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 12);
    d.setHours(20, 17, 53, 0);
    return d;
  });
  const [timeLeft, setTimeLeft] = useState(() => getTimeLeft(endDate));

  useEffect(() => {
    const id = setInterval(() => {
      setTimeLeft(getTimeLeft(endDate));
    }, 1000);
    return () => clearInterval(id);
  }, [endDate]);

  return (
    <section className="px-2.5 sm:px-4 lg:px-6">
      <div
        className="overflow-hidden rounded-3xl bg-gradient-to-br from-primary via-[#ff7a26] to-[#ff944d] p-1 shadow-lg sm:mt-12 sm:p-4"
        aria-labelledby="flash-sale-heading"
      >
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="text-white">
            <div className="flex items-center gap-2">
              <Flame className="h-5 w-5 text-amber-300" />
              <h2
                id="flash-sale-heading"
                className="text-xl font-bold sm:text-2xl"
              >
                Flash Sale
              </h2>
            </div>
            <p className="mt-1 text-sm text-white/85">
              Guaranteed lowest price · Replacement guarantee · Free delivery
            </p>
          </div>

          <div className="flex flex-col items-start gap-2 sm:items-end">
            <span className="text-xs font-semibold uppercase tracking-wider text-white/85">
              Offer ending in
            </span>
            <div className="flex items-center gap-1.5 sm:gap-2">
              <TimeBlock value={timeLeft.days} label="Days" />
              <span className="text-lg font-bold text-white/50">:</span>
              <TimeBlock value={timeLeft.hours} label="Hour" />
              <span className="text-lg font-bold text-white/50">:</span>
              <TimeBlock value={timeLeft.minutes} label="Min" />
              <span className="text-lg font-bold text-white/50">:</span>
              <TimeBlock value={timeLeft.seconds} label="Sec" />
            </div>
          </div>
        </div>

        <Carousel
          opts={{
            align: 'start',
            dragFree: true,
          }}
          className="mt-5 w-full sm:mt-6"
        >
          <div className="relative px-1 sm:px-2">
            <CarouselPrevious className={`${arrowClass} left-0 sm:left-1`} />
            <CarouselContent className="-ml-3 sm:-ml-4">
              {products.map((product, index) => (
                <CarouselItem
                  key={`flash-${product.id}-${index}`}
                  className="pl-2 basis-[65%] sm:pl-4 md:basis-[38%] lg:basis-[28%] xl:basis-[22%] 2xl:basis-[18%]"
                >
                  <ProductCard product={product} variant="compact" />
                </CarouselItem>
              ))}
            </CarouselContent>
            <CarouselNext className={`${arrowClass} right-0 sm:right-1`} />
          </div>
        </Carousel>

        <div className="mt-4 flex justify-end px-1 sm:mt-5 sm:px-2">
          <Link
            href="/offer/flash-sale"
            className="inline-flex items-center gap-1 rounded-full bg-white px-4 py-2 text-sm font-semibold text-primary shadow-sm transition hover:bg-white/90"
          >
            See all products
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
