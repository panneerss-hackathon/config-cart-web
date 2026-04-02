import { TenantConfig } from '../core/models/tenant-config.model';
import { Product, Category } from '../core/models/product.model';
import { Cart } from '../core/models/cart.model';
import { Order } from '../core/models/order.model';
import { User, AuthTokens } from '../core/models/auth.model';

// ─── Tenant Config ────────────────────────────────────────────────────────────
export const MOCK_TENANT_CONFIG: TenantConfig = {
  tenant: {
    id: 'mock-tenant-001',
    slug: 'configcart',
    name: 'ConfigCart',
    locale: 'en-IN',
    currency: 'INR',
    timezone: 'Asia/Kolkata',
  },
  branding: {
    logo: 'assets/logo.png',
    primaryColor: '#1D3557',
    secondaryColor: '#1D3557',
    fontFamily: 'Inter',
    tagline: 'Write once. Configure for anyone.',
  },
  features: {
    search: true,
    wishlist: true,
    reviews: false,
    coupons: true,
    guestCheckout: true,
    productComparison: false,
    stockBadge: true,
    saleTag: true,
    multiLanguage: false,
  },
  catalog: {
    variantTypes: ['size', 'color'],
    filterableAttributes: ['brand', 'size', 'color', 'priceRange'],
    sortOptions: ['newest', 'price_asc', 'price_desc', 'popularity'],
    productsPerPage: 12,
  },
  checkout: {
    requirePhone: true,
    requireGST: false,
    deliveryMethods: [
      { id: 'standard', label: 'Standard Delivery', days: '5-7', price: 49 },
      { id: 'express', label: 'Express Delivery', days: '1-2', price: 149 },
      { id: 'free', label: 'Free Delivery', days: '7-10', price: 0, minOrder: 999 },
    ],
    paymentMethods: ['mock', 'cod'],
  },
  homepage: {
    heroBanners: [
      {
        imageUrl: 'https://images.unsplash.com/photo-1773777488029-8ee3c931d6b7?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=1600',
        title: 'Discover the Latest Trends in Fashion',
        ctaLabel: 'Shop Now',
        ctaLink: '/products',
      },
    ],
    showFeaturedProducts: true,
    showCategoryGrid: true,
    showNewsletterBanner: false,
  },
  seo: {
    metaTitle: 'ConfigCart — Write once. Configure for anyone.',
    metaDescription: 'Open-source config-driven e-commerce platform.',
  },
};

// ─── Categories ───────────────────────────────────────────────────────────────
export const MOCK_CATEGORIES: Category[] = [
  { id: 'cat-1', name: 'Fashion', slug: 'fashion', imageUrl: 'https://images.unsplash.com/photo-1512436991641-6745cdb1723f?w=400', sortOrder: 1 },
  { id: 'cat-2', name: 'Electronics', slug: 'electronics', imageUrl: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=400', sortOrder: 2 },
  { id: 'cat-3', name: 'Home', slug: 'home', imageUrl: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=400', sortOrder: 3 },
  { id: 'cat-4', name: 'Sports', slug: 'sports', imageUrl: 'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=400', sortOrder: 4 },
  { id: 'cat-5', name: 'Beauty', slug: 'beauty', imageUrl: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=400', sortOrder: 5 },
  { id: 'cat-6', name: 'Books', slug: 'books', imageUrl: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=400', sortOrder: 6 },
];

// ─── Products ─────────────────────────────────────────────────────────────────
const makeProduct = (
  id: string, name: string, slug: string, basePrice: number, salePrice: number | undefined,
  categoryId: string, categoryName: string, imageUrl: string, isFeatured = false
): Product => ({
  id,
  sku: `SKU-${id.toUpperCase()}`,
  name,
  slug,
  description: `${name} — premium quality product from ConfigCart. Crafted for the modern lifestyle with attention to detail and superior materials.`,
  basePrice,
  salePrice,
  currency: 'INR',
  categoryId,
  category: { id: categoryId, name: categoryName, slug: categoryName.toLowerCase(), sortOrder: 1 },
  images: [
    { id: `${id}-img-1`, url: imageUrl, altText: name, sortOrder: 1, isPrimary: true },
    { id: `${id}-img-2`, url: imageUrl, altText: name, sortOrder: 2, isPrimary: false },
  ],
  variants: [
    { id: `${id}-v1`, sku: `${id}-M-BLK`, attributes: { size: 'M', color: 'Black' }, price: salePrice ?? basePrice, stock: 10, isActive: true },
    { id: `${id}-v2`, sku: `${id}-L-BLK`, attributes: { size: 'L', color: 'Black' }, price: salePrice ?? basePrice, stock: 5, isActive: true },
    { id: `${id}-v3`, sku: `${id}-M-WHT`, attributes: { size: 'M', color: 'White' }, price: salePrice ?? basePrice, stock: 8, isActive: true },
    { id: `${id}-v4`, sku: `${id}-XL-WHT`, attributes: { size: 'XL', color: 'White' }, price: salePrice ?? basePrice, stock: 0, isActive: true },
  ],
  isFeatured,
  isActive: true,
  rating: Math.floor(Math.random() * 2) + 4,
  reviewCount: Math.floor(Math.random() * 200) + 20,
});

export const MOCK_PRODUCTS: Product[] = [
  makeProduct('p001', 'Classic White Sneakers', 'classic-white-sneakers', 2999, 1999, 'cat-1', 'Fashion', 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600', true),
  makeProduct('p002', 'Premium Denim Jacket', 'premium-denim-jacket', 4999, 3499, 'cat-1', 'Fashion', 'https://images.unsplash.com/photo-1551537482-f2075a1d41f2?w=600', true),
  makeProduct('p003', 'Wireless Noise-Cancelling Headphones', 'wireless-headphones', 8999, 6999, 'cat-2', 'Electronics', 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600', true),
  makeProduct('p004', 'Smart Watch Series 5', 'smart-watch-series-5', 15999, 12999, 'cat-2', 'Electronics', 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600', true),
  makeProduct('p005', 'Minimalist Desk Lamp', 'minimalist-desk-lamp', 1499, undefined, 'cat-3', 'Home', 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=600'),
  makeProduct('p006', 'Yoga Mat Pro', 'yoga-mat-pro', 1299, 999, 'cat-4', 'Sports', 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=600'),
  makeProduct('p007', 'Vitamin C Serum', 'vitamin-c-serum', 799, 599, 'cat-5', 'Beauty', 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=600'),
  makeProduct('p008', 'Atomic Habits (Book)', 'atomic-habits', 499, 399, 'cat-6', 'Books', 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=600'),
  makeProduct('p009', 'Floral Summer Dress', 'floral-summer-dress', 2499, 1799, 'cat-1', 'Fashion', 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=600', true),
  makeProduct('p010', 'Bluetooth Speaker', 'bluetooth-speaker', 3499, 2799, 'cat-2', 'Electronics', 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=600'),
  makeProduct('p011', 'Ceramic Coffee Mug Set', 'ceramic-coffee-mug-set', 899, undefined, 'cat-3', 'Home', 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=600'),
  makeProduct('p012', 'Running Shoes Pro', 'running-shoes-pro', 5999, 4499, 'cat-4', 'Sports', 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600', true),
  makeProduct('p013', 'Leather Crossbody Bag', 'leather-crossbody-bag', 3299, 2499, 'cat-1', 'Fashion', 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=600'),
  makeProduct('p014', 'Laptop Stand Adjustable', 'laptop-stand-adjustable', 1799, 1399, 'cat-2', 'Electronics', 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=600'),
  makeProduct('p015', 'Scented Candle Collection', 'scented-candle-collection', 699, undefined, 'cat-3', 'Home', 'https://images.unsplash.com/photo-1602607826456-6f905f5c4a1e?w=600'),
  makeProduct('p016', 'Resistance Band Set', 'resistance-band-set', 599, 449, 'cat-4', 'Sports', 'https://images.unsplash.com/photo-1592669241067-6c3dc7d3cf4c?w=600'),
];

// ─── Empty Cart ───────────────────────────────────────────────────────────────
export const MOCK_EMPTY_CART: Cart = {
  id: 'mock-cart-001',
  items: [],
  subtotal: 0,
  itemCount: 0,
};

// ─── Mock User ────────────────────────────────────────────────────────────────
export const MOCK_USER: User = {
  id: 'mock-user-001',
  email: 'demo@configcart.dev',
  firstName: 'Demo',
  lastName: 'User',
  phone: '9876543210',
  role: 'CUSTOMER',
  tenantId: 'mock-tenant-001',
};

export const MOCK_ADMIN_USER: User = {
  id: 'mock-admin-001',
  email: 'admin@configcart.dev',
  firstName: 'Admin',
  lastName: 'User',
  role: 'ADMIN',
  tenantId: 'mock-tenant-001',
};

export const MOCK_TOKENS: AuthTokens = {
  accessToken: 'mock-access-token',
  refreshToken: 'mock-refresh-token',
  expiresIn: 900,
};

// ─── Mock Orders ──────────────────────────────────────────────────────────────
export const MOCK_ORDERS: Order[] = [
  {
    id: 'ord-001',
    orderNumber: 'CC-2026-00001',
    status: 'DELIVERED',
    subtotal: 8998,
    discount: 0,
    shippingCost: 0,
    tax: 0,
    total: 8998,
    shippingAddress: { line1: '123 Main St', city: 'Mumbai', state: 'Maharashtra', postalCode: '400001', country: 'IN' },
    paymentMethod: 'mock',
    paymentStatus: 'PAID',
    items: [
      { id: 'oi-1', productId: 'p001', name: 'Classic White Sneakers', sku: 'SKU-P001', price: 1999, quantity: 2, subtotal: 3998 },
      { id: 'oi-2', productId: 'p003', name: 'Wireless Headphones', sku: 'SKU-P003', price: 6999, quantity: 1, subtotal: 6999 },
    ],
    createdAt: '2026-03-15T10:00:00Z',
    updatedAt: '2026-03-20T10:00:00Z',
  },
  {
    id: 'ord-002',
    orderNumber: 'CC-2026-00002',
    status: 'PENDING',
    subtotal: 3499,
    discount: 0,
    shippingCost: 49,
    tax: 0,
    total: 3548,
    shippingAddress: { line1: '456 Park Ave', city: 'Bangalore', state: 'Karnataka', postalCode: '560001', country: 'IN' },
    paymentMethod: 'cod',
    paymentStatus: 'PENDING',
    items: [
      { id: 'oi-3', productId: 'p002', name: 'Premium Denim Jacket', sku: 'SKU-P002', price: 3499, quantity: 1, subtotal: 3499 },
    ],
    createdAt: '2026-04-01T12:00:00Z',
    updatedAt: '2026-04-01T12:00:00Z',
  },
];
