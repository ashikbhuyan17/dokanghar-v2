export type CartItem = {
  id: number;
  name: string;
  slug?: string;
  image: string;
  qty: number;
  price: number;
  product_color_id: number;
  product_variant_id: number;
  region_variant_id?: number;
  specification_id?: number;
  care_id?: number | null;
  /** Max units allowed in bag (from variant `available_stock`). */
  available_stock: number;
};

export type Cart = {
  items: CartItem[];
};
