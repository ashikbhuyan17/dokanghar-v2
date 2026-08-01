# Cart Process (Bangla)

এই ডকুমেন্টে cart কীভাবে কাজ করে — Home, Wishlist, Product Details — সংক্ষেপে বর্ণনা করা হয়েছে।

---

## ১. Home Page Process

**ফাইল:** `components/common/ProductCard.tsx`

1. User **Add to Cart** ক্লিক করে।
2. `mapHomeProductToCartItem()` দিয়ে simple cart line তৈরি হয়।
3. `useCartStore().addItem()` call হয় → cookie-তে save হয়।
4. Button **Added** (disabled) দেখায় — আবার add করা যায় না।
5. এখানে **+ / − increment/decrement নেই** — qty শুধু Cart page থেকে বদলানো যায়।

**Cart-এ যা save হয়:**

```
Redmi Pad 2
```

- শুধু product name (default)
- `product_color_id`, `region_variant_id`, `specification_id`, `care_id` = `0`

---

## ২. Wishlist Page Process

**ফাইল:** `components/common/WishlistCard.tsx`

Home page-এর মতোই:

1. **Add to Cart** → simple line add
2. **Added** দেখায় (disabled)
3. Increment/decrement নেই

**Cart name:** শুধু product name (যেমন `Redmi Pad 2`)

---

## ৩. Product Details Page Process

**ফাইল:** `components/product/detail/ProductPurchasePanel.tsx`

1. User **Color**, **Region/Variant**, **RAM & Storage**, **Care** select করে।
2. `check-variant` API দিয়ে price/stock update হয় (`ProductDetailProvider.tsx`)।
3. **Add to Cart** → `mapProductDetailToCartItem()` full variant info সহ line তৈরি করে।
4. Variant আলাদা হলে **নতুন line** add হয় — পুরনো line-এর qty বাড়ে না (merge হয় না)।
5. একই variant + care আবার add করলে qty বাড়তে পারে (exact match হলে)।
6. ওই variant cart-এ থাকলে **UpdateCart** (+/−) দেখায়।

**Cart-এ name format:**

```
Iphone 15pro Max ( 16/256GB / Global Variant / Red )
with 1 year warrenty expand (2,000 BDT)
```

- Line 1: `RAM & Storage / Region / Color`
- Line 2: Care select করলে `with ... (price BDT)`

---

## ৪. Cart Line Match (Merge Rule)

**ফাইল:** `lib/cart-line.ts`

প্রতিটি cart line-এর unique key:

```
product_id : color_id : region_id : spec_id : variant_id : care_id
```

| Source | Merge হয়? |
|--------|-----------|
| Home simple + Details variant | **না** — আলাদা line |
| Details variant A + Details variant B | **না** — আলাদা line |
| একই variant + care আবার add | **হ্যাঁ** — qty +1 |

`isCatalogCartLine()` — Home/Wishlist simple line চেনার জন্য।

---

## ৫. Qty Update কোথায়?

| জায়গা | Increment/Decrement |
|--------|---------------------|
| Home ProductCard | ❌ নেই — Added only |
| WishlistCard | ❌ নেই — Added only |
| Product Details | ✅ শুধু ওই variant line-এ UpdateCart |
| My Cart Sidebar | ❌ নেই — qty text + cart page link |
| Cart Page (`/cart`) | ✅ CartQuantityStepper (+/−) |

---

## ৬. Data Flow (সংক্ষেপে)

```
UI Click
  → cart-item-mappers (line তৈরি)
  → stores/cart-store.ts (optimistic update)
  → lib/cart.ts server actions (cookie JWT save)
  → CartHydrator + CartSidebar + CartPage reload
```

Cart cookie key: `guest_cart` (JWT, 7 days)

---

## ৭. File List

### Core (Logic)

| File | কাজ |
|------|-----|
| `lib/cart-types.ts` | `CartItem`, `Cart` type define |
| `lib/cart-line.ts` | Line key, merge, same line check, catalog line check |
| `lib/cart-item-mappers.ts` | Home / Details product → `CartItem` map |
| `lib/cart.ts` | Server actions: add, update qty, remove, clear (cookie) |
| `stores/cart-store.ts` | Zustand store — client-side cart state |

### UI — Add to Cart

| File | কাজ |
|------|-----|
| `components/common/ProductCard.tsx` | Home/category product card |
| `components/common/WishlistCard.tsx` | Wishlist page card |
| `components/product/detail/ProductPurchasePanel.tsx` | Product details add/buy |
| `components/product/detail/ProductDetailProvider.tsx` | Variant select + check-variant API |
| `components/product/AddedToCartButton.tsx` | “Added” disabled button |
| `components/product/UpdateCart.tsx` | +/− stepper (details + cart page) |

### UI — Cart Display

| File | কাজ |
|------|-----|
| `components/common/CartHydrator.tsx` | Layout load-এ server cart → store hydrate |
| `components/common/CartSidebar.tsx` | Floating “My Cart” sidebar |
| `components/cart/CartPageClient.tsx` | `/cart` page UI |
| `components/cart/CartQuantityStepper.tsx` | Cart page qty +/− |
| `app/cart/page.tsx` | Cart page server entry |
| `components/layout/LayoutHeader.tsx` | Initial cart load for layout |

### Helper

| File | কাজ |
|------|-----|
| `lib/cart-image.ts` | Cart item image URL resolve |
| `lib/product-api.ts` | Product details + check-variant API |
| `lib/product-api-types.ts` | Product API response types |

---

## ৮. Example Scenario

1. Home থেকে `Redmi Pad 2` add → cart line 1 (simple name)
2. Details থেকে `Redmi Pad 2 ( 8/256GB / WiFi / Gray )` add → cart line 2 (variant)
3. Details থেকে অন্য color/spec add → cart line 3 (নতুন)
4. Qty change → শুধু `/cart` page থেকে

---

*Last updated: project cart variant line implementation*
