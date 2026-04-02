export interface Category {
  id: string;
  name: string;
  slug: string;
  imageUrl?: string;
  parentId?: string;
  sortOrder: number;
  children?: Category[];
}

export interface ProductVariant {
  id: string;
  sku: string;
  attributes: Record<string, string>; // e.g. { size: 'M', color: 'Red' }
  price?: number;
  stock: number;
  isActive: boolean;
}

export interface ProductImage {
  id: string;
  url: string;
  altText?: string;
  sortOrder: number;
  isPrimary: boolean;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  slug: string;
  description?: string;
  basePrice: number;
  salePrice?: number;
  currency: string;
  categoryId: string;
  category?: Category;
  images: ProductImage[];
  variants: ProductVariant[];
  isFeatured: boolean;
  isActive: boolean;
  rating?: number;
  reviewCount?: number;
}

export interface ProductFilterParams {
  category?: string;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  attributes?: Record<string, string[]>;
  sort?: 'newest' | 'price_asc' | 'price_desc' | 'popularity';
  page?: number;
  size?: number;
}
