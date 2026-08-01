import Image from 'next/image';
import OfferBanner1 from '@/public/offer_banner1.png';
import OfferBanner2 from '@/public/offer_banner2.png';

/** Fallback UI for unknown `/offer/[slug]` routes. */
export default function OfferStaticFallback() {
  return (
    <div>
      <Image alt="" src={OfferBanner1} className="w-full" />
      <h1 className="my-4 w-full text-center text-2xl font-semibold text-black">
        Offer not found
      </h1>
      <Image alt="" src={OfferBanner2} className="w-full" />
      <p className="mt-6 text-center text-sm text-slate-500">
        This offer page is not available right now.
      </p>
    </div>
  );
}
