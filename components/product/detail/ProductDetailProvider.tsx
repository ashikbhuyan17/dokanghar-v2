'use client';

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { toast } from 'sonner';
import { checkProductVariant } from '@/lib/product-api';
import type { CheckVariantData, ProductDetailData } from '@/lib/product-api-types';
import { resolveProductImageUrl } from '@/lib/product-detail-utils';

type ProductDetailContextValue = {
  product: ProductDetailData;
  productcolorId: number;
  regionVariantId: number;
  specificationId: number;
  regularPrice: number;
  salePrice: number;
  discount: number;
  warranty: string;
  stockCount: number;
  variantAvailable: boolean;
  defaultInventoryId: number | null;
  selectedCareId: number | null;
  setSelectedCareId: (id: number | null) => void;
  selectColor: (productcolorId: number) => void;
  selectRegionVariant: (regionVariantId: number) => void;
  selectSpecification: (specificationId: number) => void;
  isCheckingVariant: boolean;
};

const ProductDetailContext = createContext<ProductDetailContextValue | null>(
  null,
);

type Props = {
  product: ProductDetailData;
  children: ReactNode;
};

const VARIANT_UNAVAILABLE_TOAST_ID = 'product-variant-unavailable';

export function ProductDetailProvider({ product, children }: Props) {
  const colors = product.variant_options.colors;
  const regions = product.variant_options.region_variants;
  const specifications = product.variant_options.specifications;

  const [productcolorId, setProductcolorId] = useState(
    () => colors[0]?.productcolor_id ?? 0,
  );
  const [regionVariantId, setRegionVariantId] = useState(
    () => regions[0]?.id ?? 0,
  );
  const [specificationId, setSpecificationId] = useState(
    () => specifications[0]?.id ?? 0,
  );
  const [regularPrice, setRegularPrice] = useState(
    () => product.variant?.regular_price ?? product.regular_price,
  );
  const [salePrice, setSalePrice] = useState(
    () => product.variant?.sale_price ?? product.sale_price,
  );
  const [discount, setDiscount] = useState(
    () => product.variant?.discount ?? product.discount,
  );
  const [warranty, setWarranty] = useState(() => product.warranty);
  const [stockCount, setStockCount] = useState(() => product.available_stock);
  const [variantAvailable, setVariantAvailable] = useState(
    () => product.available_stock > 0,
  );
  const [defaultInventoryId, setDefaultInventoryId] = useState<number | null>(
    null,
  );
  const [selectedCareId, setSelectedCareId] = useState<number | null>(null);
  const [isCheckingVariant, setIsCheckingVariant] = useState(false);

  const requestIdRef = useRef(0);

  const runVariantCheck = useCallback(
    async (
      nextColorId: number,
      nextRegionId: number,
      nextSpecId: number,
    ) => {
      const requestId = ++requestIdRef.current;
      setIsCheckingVariant(true);
      toast.dismiss(VARIANT_UNAVAILABLE_TOAST_ID);

      try {
        const response = await checkProductVariant(
          product.slug,
          nextColorId,
          nextRegionId,
          nextSpecId,
        );

        if (requestId !== requestIdRef.current) return;

        const data: CheckVariantData = response.data;
        setVariantAvailable(Boolean(data.available));

        if (data.available) {
          toast.dismiss(VARIANT_UNAVAILABLE_TOAST_ID);
          if (typeof data.regular_price === 'number') {
            setRegularPrice(data.regular_price);
          }
          if (typeof data.sale_price === 'number') {
            setSalePrice(data.sale_price);
          }
          if (typeof data.discount === 'number') {
            setDiscount(data.discount);
          }
          if (data.warranty) {
            setWarranty(data.warranty);
          }
          if (typeof data.stock_count === 'number') {
            setStockCount(data.stock_count);
          }
          setDefaultInventoryId(data.default_inventory_id ?? null);
        } else {
          toast.error(response.message || 'Selected variant is not available.', {
            id: VARIANT_UNAVAILABLE_TOAST_ID,
            duration: 5000,
          });
          if (typeof data.stock_count === 'number') {
            setStockCount(data.stock_count);
          }
        }
      } catch {
        if (requestId === requestIdRef.current) {
          toast.error('Could not verify variant availability.', {
            id: VARIANT_UNAVAILABLE_TOAST_ID,
            duration: 5000,
          });
        }
      } finally {
        if (requestId === requestIdRef.current) {
          setIsCheckingVariant(false);
        }
      }
    },
    [product.slug],
  );

  const selectColor = useCallback(
    (nextColorId: number) => {
      if (nextColorId === productcolorId) return;
      setProductcolorId(nextColorId);
      void runVariantCheck(nextColorId, regionVariantId, specificationId);
    },
    [productcolorId, regionVariantId, specificationId, runVariantCheck],
  );

  const selectRegionVariant = useCallback(
    (nextRegionId: number) => {
      if (nextRegionId === regionVariantId) return;
      setRegionVariantId(nextRegionId);
      void runVariantCheck(productcolorId, nextRegionId, specificationId);
    },
    [productcolorId, regionVariantId, specificationId, runVariantCheck],
  );

  const selectSpecification = useCallback(
    (nextSpecId: number) => {
      if (nextSpecId === specificationId) return;
      setSpecificationId(nextSpecId);
      void runVariantCheck(productcolorId, regionVariantId, nextSpecId);
    },
    [productcolorId, regionVariantId, specificationId, runVariantCheck],
  );

  const value = useMemo<ProductDetailContextValue>(
    () => ({
      product,
      productcolorId,
      regionVariantId,
      specificationId,
      regularPrice,
      salePrice,
      discount,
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
    }),
    [
      product,
      productcolorId,
      regionVariantId,
      specificationId,
      regularPrice,
      salePrice,
      discount,
      warranty,
      stockCount,
      variantAvailable,
      defaultInventoryId,
      selectedCareId,
      selectColor,
      selectRegionVariant,
      selectSpecification,
      isCheckingVariant,
    ],
  );

  return (
    <ProductDetailContext.Provider value={value}>
      {children}
    </ProductDetailContext.Provider>
  );
}

export function useProductDetail() {
  const context = useContext(ProductDetailContext);
  if (!context) {
    throw new Error('useProductDetail must be used within ProductDetailProvider');
  }
  return context;
}

export function useProductGalleryImages() {
  const { product } = useProductDetail();
  const mainImage = resolveProductImageUrl(product.image);

  return useMemo(() => {
    const seen = new Set<string>();
    const fromColors: string[] = [];

    for (const color of product.variant_options.colors) {
      const url = resolveProductImageUrl(color.image);
      if (!url || seen.has(url)) continue;
      seen.add(url);
      fromColors.push(url);
    }

    if (fromColors.length > 0) return fromColors;

    return mainImage ? [mainImage] : [];
  }, [mainImage, product.variant_options.colors]);
}
