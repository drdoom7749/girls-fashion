import type { AccountTab, DepartmentId, FilterState, PageRoute } from '../types/store';

export interface ParsedLocation {
  route: PageRoute;
  productId?: string;
  filters?: Partial<FilterState>;
  accountTab?: AccountTab;
  openCart?: boolean;
  compareQuery?: string;
}

const DEPARTMENT_TO_PATH: Record<DepartmentId | 'all' | 'new' | 'trending' | 'budget', string> = {
  all: '/shop',
  clothing: '/clothing',
  ethnic: '/ethnic-wear',
  makeup: '/makeup',
  skincare: '/skincare',
  haircare: '/haircare',
  accessories: '/accessories',
  footwear: '/footwear',
  gifts: '/gift-sets',
  new: '/new-arrivals',
  trending: '/trending',
  budget: '/offers/under-1200',
};

function normalizePath(rawPathname: string): string {
  const cleaned = rawPathname.trim().replace(/\/+$/, '');
  return cleaned === '' ? '/' : cleaned.toLowerCase();
}

export function parseLocation(pathname: string, search = ''): ParsedLocation {
  const path = normalizePath(pathname);
  const params = new URLSearchParams(search);
  const querySearch = params.get('q') || params.get('search') || '';

  if (path === '/' || path === '/home') {
    return { route: 'home' };
  }

  // Product detail pages: /product/:id or /products/:id
  const productMatch = path.match(/^\/products?\/([^/]+)$/);
  if (productMatch) {
    try {
      const id = decodeURIComponent(productMatch[1]);
      return { route: 'product', productId: id };
    } catch {
      return { route: 'home' };
    }
  }

  // Cart & Shopping Bag
  if (path === '/cart' || path === '/bag' || path === '/shopping-cart') {
    return { route: 'home', openCart: true };
  }

  // Account, Wishlist, Login, Registration, Profile, Orders
  if (path === '/wishlist') {
    return { route: 'account', accountTab: 'wishlist' };
  }
  if (path === '/orders' || path === '/my-orders') {
    return { route: 'account', accountTab: 'orders' };
  }
  if (path === '/addresses') {
    return { route: 'account', accountTab: 'addresses' };
  }
  if (path === '/profile' || path === '/account' || path === '/login' || path === '/signin' || path === '/register' || path === '/signup') {
    return { route: 'account', accountTab: path === '/profile' ? 'profile' : 'wishlist' };
  }

  // Checkout, Offers, Looks, Style Quiz, Admin
  if (path === '/checkout') return { route: 'checkout' };
  if (path === '/offers' || path === '/deals') return { route: 'offers' };
  if (path === '/looks' || path === '/curated-looks') return { route: 'looks' };
  if (path === '/quiz' || path === '/style-quiz') return { route: 'quiz' };
  if (path === '/compare' || path === '/price-compare') {
    return { route: 'compare', compareQuery: querySearch };
  }
  if (path === '/admin' || path === '/admin-dashboard' || path.startsWith('/admin/')) {
    return { route: 'admin' };
  }

  // Catalog & Category Routes
  const categoryMap: Record<string, Partial<FilterState>> = {
    '/shop': { department: 'all' },
    '/catalog': { department: 'all' },
    '/clothing': { department: 'clothing' },
    '/western': { department: 'clothing' },
    '/western-wear': { department: 'clothing' },
    '/ethnic': { department: 'ethnic' },
    '/ethnic-wear': { department: 'ethnic' },
    '/makeup': { department: 'makeup' },
    '/skincare': { department: 'skincare' },
    '/haircare': { department: 'haircare' },
    '/accessories': { department: 'accessories' },
    '/jewellery': { department: 'accessories', category: 'Earrings & Hoops' },
    '/jewelry': { department: 'accessories', category: 'Earrings & Hoops' },
    '/handbags': { department: 'accessories', category: 'Handbags & Mini Bags' },
    '/bags': { department: 'accessories', category: 'Handbags & Mini Bags' },
    '/footwear': { department: 'footwear' },
    '/shoes': { department: 'footwear' },
    '/gifts': { department: 'gifts' },
    '/gift-sets': { department: 'gifts' },
    '/new': { department: 'new' },
    '/new-arrivals': { department: 'new' },
    '/trending': { department: 'trending' },
    '/offers/under-1200': { department: 'budget' },
    '/budget': { department: 'budget' },
  };

  const matched = categoryMap[path];
  if (matched) {
    return {
      route: 'catalog',
      filters: querySearch ? { ...matched, search: querySearch } : matched,
    };
  }

  // Unknown path safely renders the storefront homepage
  return { route: 'home' };
}

export function buildPath(
  route: PageRoute,
  opts?: {
    productId?: string | null;
    filters?: Partial<FilterState>;
    accountTab?: AccountTab;
    compareQuery?: string;
  },
): string {
  switch (route) {
    case 'home':
      return '/';
    case 'product':
      return opts?.productId ? `/product/${encodeURIComponent(opts.productId)}` : '/shop';
    case 'catalog': {
      const dept = opts?.filters?.department || 'all';
      const category = opts?.filters?.category;
      if (dept === 'accessories' && category === 'Earrings & Hoops') return '/jewellery';
      if (dept === 'accessories' && category === 'Handbags & Mini Bags') return '/handbags';
      const base = DEPARTMENT_TO_PATH[dept] || '/shop';
      const search = opts?.filters?.search?.trim();
      return search ? `${base}?q=${encodeURIComponent(search)}` : base;
    }
    case 'checkout':
      return '/checkout';
    case 'offers':
      return '/offers';
    case 'looks':
      return '/looks';
    case 'quiz':
      return '/quiz';
    case 'compare': {
      const q = opts?.compareQuery?.trim();
      return q ? `/compare?q=${encodeURIComponent(q)}` : '/compare';
    }
    case 'admin':
      return '/admin';
    case 'account': {
      if (opts?.accountTab === 'wishlist') return '/wishlist';
      if (opts?.accountTab === 'orders') return '/orders';
      if (opts?.accountTab === 'addresses') return '/addresses';
      if (opts?.accountTab === 'profile') return '/profile';
      return '/account';
    }
    default:
      return '/';
  }
}
