'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import Autoplay from 'embla-carousel-autoplay';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { HeroBanner } from '@/lib/home-demo-data';
import { cn } from '@/lib/utils';

type Props = {
  sliders?: HeroBanner[];
  adBanners?: HeroBanner[];
};

const SHELL =
  'relative w-full overflow-hidden rounded-2xl bg-slate-100 shadow-sm ring-1 ring-slate-200/80';

const SHELL_MOBILE =
  'relative w-full overflow-hidden rounded-xl bg-slate-100 shadow-sm ring-1 ring-slate-200/80';

/** Side panel matches reference: two stacked ads beside the slider. */
const MAX_AD_BANNERS = 2;

type BannerImageProps = {
  banner: HeroBanner;
  priority?: boolean;
  sizes: string;
  className?: string;
  onLoad?: () => void;
};

/** Full-width image; height follows the asset’s natural aspect ratio from the API. */
function BannerImage({
  banner,
  priority = false,
  sizes,
  className,
  onLoad,
}: BannerImageProps) {
  return (
    <Image
      src={banner.image}
      alt={banner.alt}
      width={1920}
      height={1080}
      priority={priority}
      sizes={sizes}
      onLoad={onLoad}
      className={cn(
        'block h-auto w-full max-w-full object-contain object-center',
        className,
      )}
      style={{ width: '100%', height: 'auto' }}
    />
  );
}

function BannerFrame({
  banner,
  priority,
  sizes,
  shellClassName,
  onImageLoad,
}: {
  banner: HeroBanner;
  priority?: boolean;
  sizes: string;
  shellClassName: string;
  onImageLoad?: () => void;
}) {
  const image = (
    <BannerImage
      banner={banner}
      priority={priority}
      sizes={sizes}
      onLoad={onImageLoad}
    />
  );

  if (banner.href) {
    return (
      <Link
        href={banner.href}
        className={cn(
          'group block transition-transform duration-500 hover:opacity-[0.98]',
          shellClassName,
        )}
      >
        {image}
      </Link>
    );
  }

  return <div className={shellClassName}>{image}</div>;
}

function AdBanner({
  banner,
  mobile,
}: {
  banner: HeroBanner;
  mobile?: boolean;
}) {
  const image = (
    <BannerImage
      banner={banner}
      sizes={
        mobile ? '(max-width: 768px) 33vw' : '(max-width: 1024px) 50vw, 33vw'
      }
      className={mobile ? 'rounded-xl' : 'rounded-2xl'}
    />
  );

  if (banner.href) {
    return (
      <Link
        href={banner.href}
        className="block w-full transition-opacity hover:opacity-[0.98]"
      >
        {image}
      </Link>
    );
  }

  return <div className="w-full">{image}</div>;
}

function SliderCarousel({
  banners,
  shellClassName = SHELL,
  sizes,
  showArrows = true,
  showDots = true,
}: {
  banners: HeroBanner[];
  shellClassName?: string;
  sizes: string;
  showArrows?: boolean;
  showDots?: boolean;
}) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const [emblaRef, emblaApi] = useEmblaCarousel(
    { loop: banners.length > 1, align: 'start' },
    banners.length > 1
      ? [Autoplay({ delay: 5000, stopOnInteraction: false })]
      : [],
  );
  const [selected, setSelected] = useState(0);

  const syncViewportHeight = useCallback(() => {
    const viewport = viewportRef.current;
    if (!viewport || !emblaApi) return;
    const slide = emblaApi.slideNodes()[emblaApi.selectedScrollSnap()];
    const img = slide?.querySelector('img');
    if (!img) return;
    const h = img.getBoundingClientRect().height;
    if (h > 0) viewport.style.height = `${h}px`;
  }, [emblaApi]);

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setSelected(emblaApi.selectedScrollSnap());
    syncViewportHeight();
  }, [emblaApi, syncViewportHeight]);

  useEffect(() => {
    if (!emblaApi) return;
    onSelect();
    emblaApi.on('select', onSelect);
    emblaApi.on('reInit', onSelect);
    window.addEventListener('resize', syncViewportHeight);
    return () => {
      emblaApi.off('select', onSelect);
      emblaApi.off('reInit', onSelect);
      window.removeEventListener('resize', syncViewportHeight);
    };
  }, [emblaApi, onSelect, syncViewportHeight]);

  const setRefs = useCallback(
    (node: HTMLDivElement | null) => {
      viewportRef.current = node;
      emblaRef(node);
    },
    [emblaRef],
  );

  if (banners.length === 0) return null;

  if (banners.length === 1) {
    return (
      <BannerFrame
        banner={banners[0]}
        priority
        sizes={sizes}
        shellClassName={shellClassName}
      />
    );
  }

  return (
    <div className={cn('relative w-full', shellClassName)}>
      <div
        ref={setRefs}
        className="overflow-hidden transition-[height] duration-300"
      >
        <div className="flex touch-pan-y">
          {banners.map((banner, i) => (
            <div
              key={banner.id}
              className="relative min-w-0 shrink-0 grow-0 basis-full"
            >
              <BannerFrame
                banner={banner}
                priority={i === 0}
                sizes={sizes}
                shellClassName="rounded-none ring-0 shadow-none"
                onImageLoad={syncViewportHeight}
              />
            </div>
          ))}
        </div>
      </div>

      {showArrows ? (
        <>
          <button
            type="button"
            onClick={() => emblaApi?.scrollPrev()}
            className="absolute left-2 top-1/2 z-10 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-slate-700 shadow-md backdrop-blur-sm transition hover:bg-white"
            aria-label="Previous slide"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => emblaApi?.scrollNext()}
            className="absolute right-2 top-1/2 z-10 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-slate-700 shadow-md backdrop-blur-sm transition hover:bg-white"
            aria-label="Next slide"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </>
      ) : null}

      {showDots ? (
        <div className="absolute bottom-3 left-1/2 z-10 flex -translate-x-1/2 gap-1.5 md:bottom-4">
          {banners.map((banner, i) => (
            <button
              key={banner.id}
              type="button"
              onClick={() => emblaApi?.scrollTo(i)}
              className={cn(
                'h-1.5 rounded-full transition-all',
                i === selected ? 'w-6 bg-primary' : 'w-1.5 bg-white/80',
              )}
              aria-label={`Go to slide ${i + 1}`}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}

export default function HeroSection({ sliders = [], adBanners = [] }: Props) {
  const hasSliders = sliders.length > 0;
  const hasAds = adBanners.length > 0;
  const visibleAds = adBanners.slice(0, MAX_AD_BANNERS);

  if (!hasSliders && !hasAds) return null;

  return (
    <section
      className="mt-[4px] w-full px-2.5 sm:px-4 lg:px-6"
      aria-label="Featured promotions"
    >
      {/* Desktop: slider ~2/3 left, two stacked ads ~1/3 right */}
      <div className="hidden md:block">
        {hasSliders && hasAds ? (
          <div className="grid grid-cols-[2fr_1fr] items-stretch gap-3 lg:gap-4">
            <div className="min-w-0">
              <SliderCarousel
                banners={sliders}
                sizes="(max-width: 1536px) 66vw, 63rem"
              />
            </div>
            <div className="flex min-w-0 flex-col gap-3 lg:gap-4">
              {visibleAds.map((banner) => (
                <AdBanner key={banner.id} banner={banner} />
              ))}
            </div>
          </div>
        ) : hasSliders ? (
          <SliderCarousel
            banners={sliders}
            sizes="(max-width: 1536px) 100vw, 95rem"
          />
        ) : (
          <div
            className={cn(
              'grid gap-3 lg:gap-4',
              visibleAds.length === 1 ? 'grid-cols-1' : 'grid-cols-2',
            )}
          >
            {visibleAds.map((banner) => (
              <AdBanner key={banner.id} banner={banner} />
            ))}
          </div>
        )}
      </div>

      {/* Mobile: stack slider then ads */}
      <div className="flex flex-col gap-2 md:hidden">
        {hasSliders ? (
          <SliderCarousel
            banners={sliders}
            shellClassName={SHELL_MOBILE}
            sizes="100vw"
          />
        ) : null}

        {hasAds ? (
          <div
            className={cn(
              'grid gap-2',
              visibleAds.length === 1 ? 'grid-cols-1' : 'grid-cols-2',
            )}
          >
            {visibleAds.map((banner) => (
              <AdBanner key={banner.id} banner={banner} mobile />
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}
