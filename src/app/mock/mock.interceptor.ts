import { HttpInterceptorFn, HttpRequest, HttpHandlerFn, HttpResponse } from '@angular/common/http';
import { of, delay } from 'rxjs';
import {
  MOCK_TENANT_CONFIG, MOCK_PRODUCTS, MOCK_CATEGORIES,
  MOCK_EMPTY_CART, MOCK_USER, MOCK_ADMIN_USER, MOCK_TOKENS, MOCK_ORDERS,
} from './mock-data';

// Simulated server-side cart (in-memory for mock session)
let mockCart = { ...MOCK_EMPTY_CART, items: [] as typeof MOCK_EMPTY_CART.items };
let mockOrders = [...MOCK_ORDERS];

const ok = (data: unknown) =>
  of(new HttpResponse({ status: 200, body: { success: true, data, timestamp: new Date().toISOString() } })).pipe(delay(250));

const okList = (data: unknown[], total: number, page = 0, size = 12) =>
  of(new HttpResponse({
    status: 200,
    body: {
      success: true, data,
      meta: { page, size, totalElements: total, totalPages: Math.ceil(total / size) },
      timestamp: new Date().toISOString(),
    },
  })).pipe(delay(250));

export const mockInterceptor: HttpInterceptorFn = (req: HttpRequest<unknown>, next: HttpHandlerFn) => {
  const { url, method } = req;
  const path = url.replace(/.*\/api\/v1/, '');

  // ── Config ────────────────────────────────────────────────────────────────
  if (path === '/config/tenant' && method === 'GET') return ok(MOCK_TENANT_CONFIG);
  if (path === '/config/features' && method === 'GET') return ok(MOCK_TENANT_CONFIG.features);

  // ── Auth ──────────────────────────────────────────────────────────────────
  if (path === '/auth/login' && method === 'POST') {
    const body = req.body as { email: string; password: string };
    const user = body.email.includes('admin') ? MOCK_ADMIN_USER : MOCK_USER;
    return ok({ user, tokens: MOCK_TOKENS });
  }
  if (path === '/auth/register' && method === 'POST') return ok({ user: MOCK_USER, tokens: MOCK_TOKENS });
  if (path === '/auth/refresh' && method === 'POST') return ok(MOCK_TOKENS);
  if (path === '/auth/logout' && method === 'POST') return ok(null);
  if (path === '/auth/me' && method === 'GET') return ok(MOCK_USER);
  if (path === '/auth/forgot-password' && method === 'POST') return ok(null);
  if (path === '/auth/reset-password' && method === 'POST') return ok(null);

  // ── Products ──────────────────────────────────────────────────────────────
  if (path.startsWith('/products/categories')) return ok(MOCK_CATEGORIES);

  if (path.startsWith('/products/slug/')) {
    const slug = path.replace('/products/slug/', '');
    const product = MOCK_PRODUCTS.find((p) => p.slug === slug) ?? MOCK_PRODUCTS[0];
    return ok(product);
  }

  if (path.startsWith('/products/search')) return handleProductList(req);

  if (path.match(/^\/products\/[^/]+$/) && method === 'GET') {
    const id = path.replace('/products/', '');
    const product = MOCK_PRODUCTS.find((p) => p.id === id) ?? MOCK_PRODUCTS[0];
    return ok(product);
  }

  if (path === '/products' && method === 'GET') return handleProductList(req);

  if (path === '/products' && method === 'POST') {
    return ok({ ...MOCK_PRODUCTS[0], id: `p-${Date.now()}`, ...(req.body as object) });
  }

  if (path.match(/^\/products\/[^/]+$/) && method === 'PUT') {
    return ok({ ...MOCK_PRODUCTS[0], ...(req.body as object) });
  }

  if (path.match(/^\/products\/[^/]+$/) && method === 'DELETE') return ok(null);

  // ── Cart ──────────────────────────────────────────────────────────────────
  if (path === '/cart' && method === 'GET') return ok(mockCart);

  if (path === '/cart/items' && method === 'POST') {
    const body = req.body as { productId: string; variantId?: string; quantity: number };
    const product = MOCK_PRODUCTS.find((p) => p.id === body.productId) ?? MOCK_PRODUCTS[0];
    const variant = product.variants.find((v) => v.id === body.variantId) ?? product.variants[0];
    const price = variant?.price ?? product.salePrice ?? product.basePrice;
    const existingIdx = mockCart.items.findIndex((i) => i.productId === body.productId && i.variantId === body.variantId);

    if (existingIdx >= 0) {
      mockCart.items[existingIdx].quantity += body.quantity;
      mockCart.items[existingIdx].subtotal = mockCart.items[existingIdx].quantity * price;
    } else {
      mockCart.items.push({
        id: `ci-${Date.now()}`,
        productId: body.productId,
        variantId: body.variantId,
        name: product.name,
        sku: variant?.sku ?? product.sku,
        imageUrl: product.images[0]?.url,
        price,
        quantity: body.quantity,
        attributes: variant?.attributes,
        subtotal: price * body.quantity,
      });
    }
    mockCart = recalcCart(mockCart);
    return ok(mockCart);
  }

  if (path.match(/^\/cart\/items\/[^/]+$/) && method === 'PUT') {
    const itemId = path.replace('/cart/items/', '');
    const body = req.body as { quantity: number };
    const idx = mockCart.items.findIndex((i) => i.id === itemId);
    if (idx >= 0) {
      mockCart.items[idx].quantity = body.quantity;
      mockCart.items[idx].subtotal = mockCart.items[idx].price * body.quantity;
    }
    mockCart = recalcCart(mockCart);
    return ok(mockCart);
  }

  if (path.match(/^\/cart\/items\/[^/]+$/) && method === 'DELETE') {
    const itemId = path.replace('/cart/items/', '');
    mockCart.items = mockCart.items.filter((i) => i.id !== itemId);
    mockCart = recalcCart(mockCart);
    return ok(mockCart);
  }

  if (path === '/cart' && method === 'DELETE') {
    mockCart = { ...MOCK_EMPTY_CART, items: [] };
    return ok(mockCart);
  }

  if (path === '/cart/merge' && method === 'POST') return ok(mockCart);

  // ── Orders ────────────────────────────────────────────────────────────────
  if (path === '/orders' && method === 'POST') {
    const newOrder = {
      ...mockOrders[0],
      id: `ord-${Date.now()}`,
      orderNumber: `CC-2026-${String(mockOrders.length + 1).padStart(5, '0')}`,
      status: 'PENDING' as const,
      paymentStatus: 'PENDING' as const,
      subtotal: mockCart.subtotal,
      total: mockCart.subtotal + 49,
      shippingCost: 49,
      discount: 0,
      tax: 0,
      items: mockCart.items.map((i, idx) => ({
        id: `oi-new-${idx}`,
        productId: i.productId,
        variantId: i.variantId,
        name: i.name,
        sku: i.sku,
        price: i.price,
        quantity: i.quantity,
        subtotal: i.subtotal,
      })),
      shippingAddress: (req.body as any).shippingAddress,
      paymentMethod: (req.body as any).paymentMethod,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    mockOrders.unshift(newOrder);
    return ok(newOrder);
  }

  if (path === '/orders' && method === 'GET') {
    const page = Number(req.params.get('page') ?? 0);
    const size = Number(req.params.get('size') ?? 10);
    return okList(mockOrders, mockOrders.length, page, size);
  }

  if (path.match(/^\/orders\/[^/]+$/) && method === 'GET') {
    const id = path.replace('/orders/', '');
    const order = mockOrders.find((o) => o.id === id) ?? mockOrders[0];
    return ok(order);
  }

  if (path.match(/^\/orders\/[^/]+\/cancel$/) && method === 'POST') {
    const id = path.replace('/orders/', '').replace('/cancel', '');
    const order = mockOrders.find((o) => o.id === id);
    if (order) order.status = 'CANCELLED';
    return ok(order ?? mockOrders[0]);
  }

  if (path.match(/^\/orders\/[^/]+\/status$/) && method === 'PUT') {
    const id = path.replace('/orders/', '').replace('/status', '');
    const order = mockOrders.find((o) => o.id === id);
    if (order) order.status = (req.body as any).status;
    return ok(order ?? mockOrders[0]);
  }

  // Pass through anything not matched
  return next(req);
};

function handleProductList(req: HttpRequest<unknown>) {
  let products = [...MOCK_PRODUCTS];
  const category = req.params.get('category');
  const search = req.params.get('search');
  const minPrice = req.params.get('minPrice');
  const maxPrice = req.params.get('maxPrice');
  const sort = req.params.get('sort') ?? 'newest';
  const page = Number(req.params.get('page') ?? 0);
  const size = Number(req.params.get('size') ?? 12);

  if (category) products = products.filter((p) => p.category?.name === category);
  if (search) products = products.filter((p) => p.name.toLowerCase().includes(search.toLowerCase()));
  if (minPrice) products = products.filter((p) => (p.salePrice ?? p.basePrice) >= Number(minPrice));
  if (maxPrice) products = products.filter((p) => (p.salePrice ?? p.basePrice) <= Number(maxPrice));

  if (sort === 'price_asc') products.sort((a, b) => (a.salePrice ?? a.basePrice) - (b.salePrice ?? b.basePrice));
  else if (sort === 'price_desc') products.sort((a, b) => (b.salePrice ?? b.basePrice) - (a.salePrice ?? a.basePrice));
  else if (sort === 'popularity') products.sort((a, b) => (b.reviewCount ?? 0) - (a.reviewCount ?? 0));

  const total = products.length;
  const paged = products.slice(page * size, page * size + size);
  return okList(paged, total, page, size);
}

function recalcCart(cart: typeof mockCart) {
  const subtotal = cart.items.reduce((sum, i) => sum + i.subtotal, 0);
  const itemCount = cart.items.reduce((sum, i) => sum + i.quantity, 0);
  return { ...cart, subtotal, itemCount };
}
