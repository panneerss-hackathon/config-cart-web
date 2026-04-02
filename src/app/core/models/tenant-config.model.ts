export interface TenantInfo {
  id: string;
  slug: string;
  name: string;
  locale: string;
  currency: string;
  timezone: string;
}

export interface Branding {
  logo: string;
  primaryColor: string;
  secondaryColor: string;
  fontFamily: string;
  tagline: string;
}

export interface Features {
  search: boolean;
  wishlist: boolean;
  reviews: boolean;
  coupons: boolean;
  guestCheckout: boolean;
  productComparison: boolean;
  stockBadge: boolean;
  saleTag: boolean;
  multiLanguage: boolean;
}

export interface CatalogConfig {
  variantTypes: string[];
  filterableAttributes: string[];
  sortOptions: string[];
  productsPerPage: number;
}

export interface DeliveryMethodConfig {
  id: string;
  label: string;
  days: string;
  price: number;
  minOrder?: number;
}

export interface CheckoutConfig {
  requirePhone: boolean;
  requireGST: boolean;
  deliveryMethods: DeliveryMethodConfig[];
  paymentMethods: string[];
}

export interface HeroBanner {
  imageUrl: string;
  title: string;
  ctaLabel: string;
  ctaLink: string;
}

export interface HomepageConfig {
  heroBanners: HeroBanner[];
  showFeaturedProducts: boolean;
  showCategoryGrid: boolean;
  showNewsletterBanner: boolean;
}

export interface SeoConfig {
  metaTitle: string;
  metaDescription: string;
}

export interface TenantConfig {
  tenant: TenantInfo;
  branding: Branding;
  features: Features;
  catalog: CatalogConfig;
  checkout: CheckoutConfig;
  homepage: HomepageConfig;
  seo: SeoConfig;
}
