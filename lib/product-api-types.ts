export type ProductColorOption = {
  productcolor_id: number;
  color_id: number;
  title: string;
  image: string;
};

export type RegionVariantOption = {
  id: number;
  title: string;
};

export type SpecificationOption = {
  id: number;
  title: string;
  specification_type_id: number;
  specification_type_title: string;
};

export type ProductCare = {
  id: number;
  title: string;
  price: number;
  status: string;
};

export type ProductVariantSummary = {
  id: number;
  product_id: number;
  condition: string;
  regular_price: number;
  sale_price: number;
  discount: number;
};

export type RelatedProductApi = {
  id: number;
  product_name: string;
  slug: string;
  image: string;
  product_type: string;
  regular_price: number;
  sale_price: number;
  discount: number;
  available_stock: number;
  variant: ProductVariantSummary | null;
};

export type ProductDetailData = {
  id: number;
  product_name: string;
  slug: string;
  sku: string;
  image: string;
  short_description: string;
  long_description: string;
  min_booking: number;
  warranty: string;
  delivery_with_in: string;
  purchase_point: number;
  product_type: string;
  regular_price: number;
  sale_price: number;
  discount: number;
  available_stock: number;
  condition: string;
  variant: ProductVariantSummary | null;
  cares: ProductCare[];
  variant_options: {
    colors: ProductColorOption[];
    region_variants: RegionVariantOption[];
    specifications: SpecificationOption[];
  };
  related_products: RelatedProductApi[];
};

export type ProductDetailResponse = {
  success: boolean;
  message: string;
  data: ProductDetailData;
};

export type CheckVariantData = {
  available: boolean;
  product_id: number;
  product_slug?: string;
  productcolor_id: number;
  region_variant_id: number | string;
  specification_id: number;
  regular_price?: number;
  sale_price?: number;
  discount?: number;
  warranty?: string;
  stock_count?: number;
  default_inventory_id?: number;
  inventory_ids?: number[];
};

export type CheckVariantResponse = {
  success: boolean;
  message: string;
  data: CheckVariantData;
};
