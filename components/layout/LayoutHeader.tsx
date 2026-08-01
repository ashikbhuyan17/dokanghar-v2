import CartHydrator from '@/components/common/CartHydrator';
import Header from '@/components/common/Header';
import WishlistStoreInit from '@/components/common/WishlistStoreInit';
import buildCategoryMenu, {
  fetchHeaderCategories,
} from '@/fetch/buildCategoryMenu';
import { getLayoutSessionUser } from '@/lib/auth-session';
import { getWishlistSummary } from '@/lib/wishlist';
import { getCart } from '@/lib/cart';
import { getSiteLogoUrl, getSiteSettingsPublic } from '@/lib/site';

export async function LayoutHeader() {
  const [categories, headerCategories, user, initialCart, settings] =
    await Promise.all([
      buildCategoryMenu(),
      fetchHeaderCategories(),
      getLayoutSessionUser(),
      getCart(),
      getSiteSettingsPublic(),
    ]);

  const wishlistSummary = user
    ? await getWishlistSummary()
    : { count: 0, productIds: [] as number[], entries: [] };

  return (
    <>
      <CartHydrator cart={initialCart} />
      <WishlistStoreInit
        entries={wishlistSummary.entries}
        count={wishlistSummary.count}
      />
      <Header
        categories={categories}
        headerCategories={headerCategories}
        user={user}
        phone={settings.phone_1 || ''}
        logoSrc={getSiteLogoUrl(settings.light_logo)}
      />
      {/* <CartSidebar initialCart={initialCart} /> */}
    </>
  );
}
