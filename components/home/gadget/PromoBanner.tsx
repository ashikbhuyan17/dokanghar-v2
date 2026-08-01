import Image from 'next/image';
import Link from 'next/link';
import type { HeroBanner } from '@/lib/home-demo-data';

const WRAPPER =
  'group block w-full overflow-hidden rounded-md lg:rounded-xl shadow-sm ring-1 ring-slate-200/80';

type Props = {
  banners?: HeroBanner[];
};

function MiddleBannerItem({ banner }: { banner: HeroBanner }) {
  const image = (
    <Image
      src={banner.image}
      alt={banner.alt}
      width={1920}
      height={480}
      sizes="(max-width: 1280px) 95vw, 1520px"
      className="block h-auto w-full max-w-full object-contain object-center transition-transform duration-500 group-hover:scale-[1.01]"
      style={{ width: '100%', height: 'auto' }}
    />
  );

  if (banner.href) {
    const isExternal =
      banner.href.startsWith('http://') || banner.href.startsWith('https://');

    if (isExternal) {
      return (
        <a
          href={banner.href}
          target="_blank"
          rel="noopener noreferrer"
          className={WRAPPER}
        >
          {image}
        </a>
      );
    }

    return (
      <Link href={banner.href} className={WRAPPER}>
        {image}
      </Link>
    );
  }

  return <div className={WRAPPER}>{image}</div>;
}

export default function PromoBanner({ banners = [] }: Props) {
  if (banners.length === 0) return null;

  return (
    <section className="px-2.5 sm:px-4 lg:px-6">
      <div className="space-y-4">
        {banners.map((banner) => (
          <MiddleBannerItem key={banner.id} banner={banner} />
        ))}
      </div>
    </section>
  );
}
