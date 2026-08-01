'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Eye,
  Share2,
  ShoppingCart,
  Wallet,
  Package,
  Truck,
  CreditCard,
  Award,
  ArrowRight,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { formatProductPrice } from '@/lib/product-demo-data';
import { mapProductDetailToCartItem } from '@/lib/cart-item-mappers';
import { isSameCartLine } from '@/lib/cart-line';
import { useCartStore } from '@/stores/cart-store';
import UpdateCart from '@/components/product/UpdateCart';
import WishlistButton from '@/components/product/WishlistButton';
import { useClientLoggedIn } from '@/lib/auth-client';
import { useProductDetail } from './ProductDetailProvider';
import { resolveProductImageUrl } from '@/lib/product-detail-utils';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

export default function ProductPurchasePanel() {
  const router = useRouter();
  const addItem = useCartStore((s) => s.addItem);
  const cart = useCartStore((s) => s.cart);
  const {
    product,
    productcolorId,
    regionVariantId,
    specificationId,
    regularPrice,
    salePrice,
    warranty,
    stockCount,
    variantAvailable,
    defaultInventoryId,
    selectedCareId,
    setSelectedCareId,
    selectColor,
    selectRegionVariant,
    selectSpecification,
    isCheckingVariant,
  } = useProductDetail();

  const [agreedTerms, setAgreedTerms] = useState(true);
  const loggedIn = useClientLoggedIn();

  const colors = product.variant_options.colors;
  const regions = product.variant_options.region_variants;
  const specifications = product.variant_options.specifications;

  const color = colors.find((c) => c.productcolor_id === productcolorId);
  const region = regions.find((r) => r.id === regionVariantId);
  const specification = specifications.find((s) => s.id === specificationId);

  const selectedCare = product.cares.find((care) => care.id === selectedCareId);
  const carePrice = selectedCare?.price ?? 0;
  const offerPrice = salePrice + carePrice;
  const regularPriceWithCare = regularPrice + carePrice;
  const basePrice = offerPrice;
  const inStock = variantAvailable && stockCount > 0;

  const toggleCare = (id: number) => {
    setSelectedCareId(selectedCareId === id ? null : id);
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success('Link copied to clipboard');
    } catch {
      toast.error('Could not copy link');
    }
  };

  const cartItem = useMemo(
    () =>
      mapProductDetailToCartItem({
        product,
        productcolorId,
        regionVariantId,
        specificationId,
        defaultInventoryId,
        price: basePrice,
        stockCount,
        colorTitle: color?.title,
        regionTitle: region?.title,
        specificationTitle: specification?.title,
        colorImage: color?.image ?? product.image,
        careId: selectedCareId,
        careTitle: selectedCare?.title,
        carePrice: selectedCare?.price,
      }),
    [
      product,
      productcolorId,
      regionVariantId,
      specificationId,
      defaultInventoryId,
      basePrice,
      stockCount,
      color?.title,
      color?.image,
      region?.title,
      specification?.title,
      selectedCareId,
      selectedCare?.title,
      selectedCare?.price,
    ],
  );

  const lineInCart = cart.items.find((item) => isSameCartLine(item, cartItem));

  const handleAddToCart = () => {
    if (!agreedTerms) {
      toast.error('Please agree to Terms & Conditions');
      return;
    }
    if (!inStock) {
      toast.error('Selected variant is not available.');
      return;
    }
    addItem(cartItem);
    toast.success('Added to cart');
  };

  const handleBuyNow = () => {
    if (!agreedTerms) {
      toast.error('Please agree to Terms & Conditions');
      return;
    }
    if (!inStock) {
      toast.error('Selected variant is not available.');
      return;
    }
    addItem(cartItem);
    router.push('/cart');
  };

  const subtitle = [color?.title, region?.title, specification?.title]
    .filter(Boolean)
    .join(' | ');

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <span className="rounded-md bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">
          Condition: {product.condition}
        </span>
        <div className="flex items-center gap-1.5">
          {loggedIn ? (
            <WishlistButton
              productId={product.id}
              productSlug={product.slug}
              variant="button"
              className="h-8 shrink-0 gap-1.5 rounded-md border-slate-200 px-2.5 text-xs font-semibold hover:bg-slate-50 sm:px-3"
            />
          ) : null}
          <Button
            variant="outline"
            size="sm"
            className="h-8 gap-1.5 rounded-md border-slate-200 text-xs font-semibold"
            onClick={handleShare}
          >
            <Share2 className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Share</span>
          </Button>
        </div>
      </div>

      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          {product.product_name}
        </h1>
        {subtitle ? (
          <p className="mt-1 text-sm text-slate-500 sm:text-base">{subtitle}</p>
        ) : null}
      </div>

      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="text-2xl font-bold text-primary sm:text-3xl">
          {formatProductPrice(basePrice)}
        </span>
        <span className="text-base text-slate-400 line-through sm:text-lg">
          {formatProductPrice(regularPriceWithCare)}
        </span>
      </div>

      <p className="flex items-center gap-2 text-sm text-slate-600">
        <Eye className="h-4 w-4 text-primary" />
        <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
        37 people viewing this product now
      </p>

      {product.short_description ? (
        <div
          className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/80 p-4 text-sm text-slate-700 [&_p]:leading-relaxed"
          dangerouslySetInnerHTML={{ __html: product.short_description }}
        />
      ) : null}

      {colors.length > 0 ? (
        <div>
          <p className="mb-2.5 text-sm font-semibold text-slate-800">
            Color:{' '}
            <span className="font-normal text-slate-600">{color?.title}</span>
          </p>
          <div className="flex flex-wrap gap-2.5">
            {colors.map((c) => (
              <button
                key={c.productcolor_id}
                type="button"
                onClick={() => selectColor(c.productcolor_id)}
                disabled={isCheckingVariant}
                className={cn(
                  'relative h-14 w-14 overflow-hidden rounded-xl border-2 bg-white p-1 transition sm:h-16 sm:w-16',
                  productcolorId === c.productcolor_id
                    ? 'border-primary ring-2 ring-primary/20'
                    : 'border-slate-200 hover:border-primary/50',
                )}
                title={c.title}
              >
                <Image
                  src={resolveProductImageUrl(c.image)}
                  alt={c.title}
                  fill
                  sizes="64px"
                  className="object-contain p-0.5"
                />
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {regions.length > 0 ? (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <p className="shrink-0 text-sm font-semibold text-slate-800">
            Region / Variant:
          </p>
          <div className="flex flex-wrap gap-2">
            {regions.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => selectRegionVariant(r.id)}
                disabled={isCheckingVariant}
                className={cn(
                  'rounded-lg border px-3 py-2 text-xs font-semibold transition sm:text-sm',
                  regionVariantId === r.id
                    ? 'border-primary bg-primary/5 text-primary'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-primary/40',
                )}
              >
                {r.title}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {specifications.length > 0 ? (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <p className="shrink-0 text-sm font-semibold text-slate-800">
            RAM &amp; Storage:
          </p>
          <div className="flex flex-wrap gap-2">
            {specifications.map((spec) => (
              <button
                key={spec.id}
                type="button"
                onClick={() => selectSpecification(spec.id)}
                disabled={isCheckingVariant}
                className={cn(
                  'rounded-lg border px-3 py-2 text-xs font-semibold transition sm:text-sm',
                  specificationId === spec.id
                    ? 'border-primary bg-primary/5 text-primary'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-primary/40',
                )}
              >
                {spec.title}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {[
          {
            icon: Wallet,
            label: 'Minimum Booking',
            value: formatProductPrice(product.min_booking),
          },
          {
            icon: Award,
            label: 'Purchase Points',
            value: `${product.purchase_point} Points`,
          },
          {
            icon: CreditCard,
            label: 'EMI Available',
            value: 'Details',
            href: '/pages/emi-policy',
          },
        ].map(({ icon: Icon, label, value, href }) => (
          <div
            key={label}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-center sm:text-left"
          >
            <Icon className="mx-auto mb-1 h-4 w-4 text-primary sm:mx-0" />
            <p className="text-[10px] font-medium uppercase tracking-wide text-slate-500">
              {label}
            </p>
            {href ? (
              <Link
                href={href}
                className="text-sm font-semibold text-primary hover:underline"
              >
                {value}
              </Link>
            ) : (
              <p className="text-sm font-semibold text-slate-800">{value}</p>
            )}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div className="rounded-xl border border-primary bg-primary/5 p-3 text-left ring-1 ring-primary/20">
          <p className="text-xs font-medium text-slate-500">Offer Price</p>
          <p className="text-lg font-bold text-primary">
            {formatProductPrice(offerPrice)}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3 text-left">
          <p className="text-xs font-medium text-slate-500">Regular Price</p>
          <p className="text-lg font-bold text-slate-500 line-through">
            {formatProductPrice(regularPriceWithCare)}
          </p>
        </div>
      </div>

      <p className="flex items-center gap-2 text-sm text-slate-600">
        <Truck className="h-4 w-4 text-primary" />
        Estimated delivery: {product.delivery_with_in}
      </p>

      {product.cares.length > 0 ? (
        <div className="overflow-hidden rounded-xl border border-slate-200">
          <div className="bg-slate-900 px-4 py-2.5 text-sm font-bold text-white">
            Livewire Care Add-ons
          </div>
          <div className="divide-y divide-slate-100 bg-white p-3">
            {product.cares.map((addon) => (
              <label
                key={addon.id}
                className="flex cursor-pointer items-start gap-3 py-2.5"
              >
                <Checkbox
                  checked={selectedCareId === addon.id}
                  onCheckedChange={() => toggleCare(addon.id)}
                  className="mt-0.5 border-primary data-[state=checked]:bg-primary"
                />
                <span className="min-w-0 flex-1 text-sm text-slate-700">
                  {addon.title}
                </span>
                <span className="shrink-0 text-sm font-bold text-primary">
                  {formatProductPrice(addon.price)}
                </span>
              </label>
            ))}
          </div>
        </div>
      ) : null}

      <label className="flex cursor-pointer items-start gap-2.5">
        <Checkbox
          checked={agreedTerms}
          onCheckedChange={(v) => setAgreedTerms(v === true)}
          className="mt-0.5 border-primary data-[state=checked]:bg-primary"
        />
        <span className="text-sm text-slate-600">
          I agree to Livewire&apos;s{' '}
          <Link
            href="/pages/terms-conditions"
            className="font-semibold text-primary hover:underline"
            onClick={(e) => e.stopPropagation()}
          >
            Terms &amp; Conditions
          </Link>
        </span>
      </label>

      <p className="text-center text-2xl font-bold text-primary sm:text-3xl">
        {formatProductPrice(basePrice)}
      </p>

      <div className="grid grid-cols-2 gap-2 sm:gap-3">
        {lineInCart ? (
          <UpdateCart cart={lineInCart} variant="card" className="h-11" />
        ) : (
          <Button
            className="h-11 rounded-lg bg-primary text-sm font-bold uppercase text-white shadow-sm hover:bg-primary/90 disabled:bg-primary/40"
            disabled={!agreedTerms || !inStock || isCheckingVariant}
            onClick={handleAddToCart}
          >
            <ShoppingCart className="mr-2 h-4 w-4" />
            Add to Cart
          </Button>
        )}
        <Button
          className="h-11 rounded-lg bg-secondary text-sm font-bold uppercase text-white hover:bg-secondary/90 disabled:opacity-60"
          disabled={!agreedTerms || !inStock || isCheckingVariant}
          onClick={handleBuyNow}
        >
          Buy Now
          <ArrowRight className="ml-2 h-4 w-4" />
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:gap-3">
        <Button
          className={cn(
            'h-11 rounded-lg text-sm font-bold uppercase text-white',
            inStock
              ? 'bg-emerald-600 hover:bg-emerald-700'
              : 'cursor-not-allowed bg-slate-400 hover:bg-slate-400',
          )}
        >
          <Package className="mr-2 h-4 w-4" />
          {inStock ? 'In Stock' : 'Out of Stock'}
        </Button>
        <Button
          type="button"
          className="h-11 rounded-lg bg-black text-sm font-bold uppercase text-white hover:bg-black/90"
        >
          <Wallet className="mr-2 h-4 w-4" />
          {warranty}
        </Button>
      </div>
    </div>
  );
}
