export type HomeProduct = {
  id: string;
  name: string;
  slug: string;
  image: string;
  price: number;
  originalPrice: number;
  badge?: string;
  badgeEmoji?: string;
  variant?: string;
  viewers?: number;
  inStock?: boolean;
  productVariantId?: number;
  productColorId?: number;
  availableStock?: number;
  discount?: number;
};

export type HeroBanner = {
  id: string;
  image: string;
  alt: string;
  href?: string;
};

export type CategoryItem = {
  name: string;
  slug: string;
  image: string;
};

export const TRUST_ITEMS = [
  { icon: 'shield', label: '100% Genuine Products' },
  { icon: 'truck', label: 'Super fast Delivery' },
  { icon: 'credit-card', label: '36 Months Installments' },
  { icon: 'refresh', label: '2 Years Replacement' },
  { icon: 'tag', label: 'Best Price in BD' },
] as const;

export const CATEGORIES: CategoryItem[] = [
  { name: 'Phones', slug: 'phones', image: '/categories/phones.jpeg' },
  { name: 'Tablet', slug: 'tablet', image: '/categories/tablet.jpeg' },
  { name: 'Laptop', slug: 'laptop', image: '/categories/laptop.jpeg' },
  {
    name: 'Smart Watch',
    slug: 'smart-watch',
    image: '/categories/watch.jpeg',
  },
  { name: 'AirPods', slug: 'airpods', image: '/categories/airpods.jpeg' },
  { name: 'Sounds', slug: 'sounds', image: '/categories/sounds.jpeg' },
  {
    name: 'Accessories',
    slug: 'accessories',
    image: '/categories/accessories.jpeg',
  },
  { name: 'Gadgets', slug: 'gadgets', image: '/categories/gadget.jpeg' },
  { name: 'Earbuds', slug: 'earbuds', image: '/categories/earbuds.jpeg' },
  {
    name: 'Phone Cases',
    slug: 'phone-cases',
    image: '/categories/cases.jpeg',
  },
  {
    name: 'Screen Protectors',
    slug: 'screen-protectors',
    image: '/categories/screen.jpeg',
  },
  {
    name: 'Over-Ear Headphones',
    slug: 'headphones',
    image: '/categories/headphones.jpeg',
  },
  {
    name: 'MacBook Case',
    slug: 'macbook-case',
    image: '/categories/macbook.jpeg',
  },
  {
    name: 'Power Banks',
    slug: 'power-banks',
    image: '/categories/powerbanks.jpeg',
  },
  { name: 'Adapters', slug: 'adapters', image: '/categories/adapters.jpeg' },
  { name: 'Smart TV', slug: 'smart-tv', image: '/categories/tv.jpeg' },
];

export function formatBDT(amount: number): string {
  return `৳ ${formatBDTNumber(amount)}`;
}

export function formatBDTNumber(amount: number): string {
  return new Intl.NumberFormat('en-IN').format(amount);
}

export function discountPercent(price: number, originalPrice: number): number {
  if (originalPrice <= 0) return 0;
  return Math.round(((originalPrice - price) / originalPrice) * 100);
}
