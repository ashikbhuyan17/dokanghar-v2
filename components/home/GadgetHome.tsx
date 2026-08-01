import HeroSection from './gadget/HeroSection';
import TrustBar from './gadget/TrustBar';
import CategoryGrid from './gadget/CategoryGrid';
import FlashSaleSection from './gadget/FlashSaleSection';
import ProductShowcase from './gadget/ProductShowcase';
import PromoBanner from './gadget/PromoBanner';
import CategoryProductsSection from './gadget/CategoryProductsSection';
import BrandsSection from './gadget/BrandsSection';
import { fetchMiddleCategories } from '@/fetch/buildCategoryMenu';
import { fetchAdsBanners, fetchHomeHeroData } from '@/lib/home-banners';
import { fetchAuthenticityItems } from '@/lib/authenticity';
import { fetchHomeBrands } from '@/lib/brands';
import {
  fetchCategoriesWithProducts,
  fetchHomeBestDeals,
  fetchHomeFlashSale,
  fetchHomeTrending,
} from '@/lib/home-products';

export default async function GadgetHome() {
  const [
    { sliders, adBanners },
    middlePromoBanners,
    middleCategories,
    authenticityItems,
    brands,
    flashSaleProducts,
    bestDealProducts,
    trendingProducts,
    categoryProducts,
  ] = await Promise.all([
    fetchHomeHeroData(),
    fetchAdsBanners(2),
    fetchMiddleCategories(),
    fetchAuthenticityItems(),
    fetchHomeBrands(),
    fetchHomeFlashSale(),
    fetchHomeBestDeals(),
    fetchHomeTrending(),
    fetchCategoriesWithProducts(),
  ]);

  return (
    <main className="mx-auto w-full max-w-[95rem] space-y-4 md:space-y-10">
      <HeroSection sliders={sliders} adBanners={adBanners} />
      <TrustBar items={authenticityItems} />
      <CategoryGrid categories={middleCategories} />
      {flashSaleProducts.length > 0 ? (
        <FlashSaleSection products={flashSaleProducts} />
      ) : null}
      {bestDealProducts.length > 0 ? (
        <ProductShowcase
          id="best-deals"
          title="Best Deal Products"
          subtitle="Hand-picked offers on top brands"
          products={bestDealProducts}
          seeAllHref="/offer/best-deals"
          className="px-2.5 sm:px-4 lg:px-6"
        />
      ) : null}
      <PromoBanner banners={middlePromoBanners} />
      {trendingProducts.length > 0 ? (
        <ProductShowcase
          id="recently-added"
          title="Recently Added"
          subtitle="Fresh arrivals just landed"
          products={trendingProducts}
          seeAllHref="/offer/trending"
          className="px-2.5 sm:px-4 lg:px-6"
        />
      ) : null}
      {categoryProducts.some((c) => c.products.length > 0) ? (
        <CategoryProductsSection categories={categoryProducts} />
      ) : null}
      <BrandsSection brands={brands} />
    </main>
  );
}
