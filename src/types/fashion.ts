export type SizeOption = 'XS' | 'S' | 'M' | 'L' | 'XL';

export type GenderCategory = 'Women' | 'Men' | 'Unisex';

export type CollectionTag = 'New Arrivals' | 'Best Sellers' | 'The Rail';

export interface ColorVariant {
  name: string;
  hex: string;
}

export interface Product {
  id: string;
  sku: string;
  indexLabel: string;
  name: string;
  shortName: string;
  subtitle: string;
  category: GenderCategory;
  collections: CollectionTag[];
  priceINR: number;
  description: string;
  craftNote: string;
  fabric: string;
  colors: ColorVariant[];
  sizes: SizeOption[];
  modelImage: string;
  garmentImage: string;
  editorialImage?: string;
}

export interface CartItem {
  key: string; // `${productId}__${colorName}__${size}`
  product: Product;
  color: ColorVariant;
  size: SizeOption;
  quantity: number;
}
