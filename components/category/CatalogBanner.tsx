import Image from 'next/image';
import { resolveApiImage } from '@/lib/home-banners';
import { cn } from '@/lib/utils';

type Props = {
  imagePath?: string | null;
  alt?: string;
  className?: string;
};

export default function CatalogBanner({
  imagePath,
  alt = '',
  className,
}: Props) {
  const src = resolveApiImage(imagePath);
  if (!src) return null;

  return (
    <section
      className={cn(
        'w-full overflow-hidden rounded-md lg:rounded-xl border border-slate-200/80 shadow-sm',
        className,
      )}
    >
      <Image
        alt={alt || 'Category banner'}
        src={src}
        width={1920}
        height={1080}
        priority
        sizes="(max-width: 1536px) 100vw, 95rem"
        className="block h-auto w-full max-w-full object-contain object-center"
        style={{ width: '100%', height: 'auto' }}
      />
    </section>
  );
}
