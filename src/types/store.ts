export type DepartmentId =
  | 'clothing'
  | 'ethnic'
  | 'makeup'
  | 'skincare'
  | 'haircare'
  | 'accessories'
  | 'footwear'
  | 'gifts';

export type PageRoute =
  | 'home'
  | 'catalog'
  | 'product'
  | 'checkout'
  | 'account'
  | 'offers'
  | 'looks'
  | 'quiz'
  | 'compare'
  | 'admin';

export type AccountTab = 'wishlist' | 'orders' | 'addresses' | 'profile' | 'recent';

export interface ProductColor {
  name: string;
  hex: string;
}

export interface ProductGalleryFrame {
  url: string;
  angle: string;
  alt: string;
  style: 'Studio' | 'Lifestyle' | 'Editorial' | 'Close-up' | 'Packaging';
  objectPosition?: string;
}

export interface Product {
  id: string;
  name: string;
  brand: string;
  department: DepartmentId;
  category: string;
  price: number;
  originalPrice: number;
  rating: number;
  reviewCount: number;
  stock: number;
  description: string;
  fabric?: string;
  occasion?: string;
  imageUrl: string;
  imageFocus?: string;
  gallery?: string[];
  galleryFrames?: ProductGalleryFrame[];
  imageSource?: string;
  imageLicense?: string;
  sizes: string[];
  colors: ProductColor[];
  collectionTag?: string;
  isNew?: boolean;
  isBestSeller?: boolean;
  isTrending?: boolean;
  active: boolean;
  completeLookIds?: string[];
  specs?: { label: string; value: string }[];
  source?: 'catalog' | 'firestore';
}

export interface CartItem {
  key: string; // productId + size + color
  productId: string;
  name: string;
  brand: string;
  price: number;
  originalPrice: number;
  imageUrl: string;
  size: string;
  color: string;
  quantity: number;
}

export interface WishlistItem {
  productId: string;
  name: string;
  brand: string;
  price: number;
  originalPrice: number;
  imageUrl: string;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  phone?: string;
  photoUrl?: string;
  role: 'customer';
  stylePreference?: string;
  personalizationConsent?: boolean;
  recentlyViewed?: string[];
}

export interface Address {
  id: string;
  userId: string;
  fullName: string;
  phone: string;
  line1: string;
  city: string;
  state: string;
  pincode: string;
  label?: string;
}

export type PaymentMethod = 'cod' | 'upi' | 'card' | 'netbanking';
export type PaymentStatus = 'pending_cod' | 'awaiting_gateway' | 'paid_verified';
export type OrderStatus = 'placed' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';

export interface PurchaseLineItem {
  productId: string;
  name: string;
  brand: string;
  size: string;
  color: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface OrderRecord {
  id: string;
  userId: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  status: OrderStatus;
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  couponCode?: string;
  itemSummary: string;
  itemCount: number;
  items?: PurchaseLineItem[];
  source?: 'firestore' | 'supabase' | 'both';
  syncedToSupabase?: boolean;
  createdAt?: Date | null;
}

export interface ReviewRecord {
  id: string;
  userId: string;
  productId: string;
  authorName: string;
  rating: number;
  title: string;
  comment: string;
  createdAt?: Date | null;
}

export interface Coupon {
  id: string;
  code: string;
  title: string;
  discountPercent: number;
  maxDiscount: number;
  minOrder: number;
  active: boolean;
}

export interface Banner {
  id: string;
  title: string;
  subtitle: string;
  code?: string;
  active: boolean;
}

export interface NewsletterRecord {
  id: string;
  email: string;
  createdAt?: Date | null;
}

export interface FilterState {
  department: DepartmentId | 'all' | 'new' | 'trending' | 'budget';
  category: string;
  search: string;
  size: string;
  color: string;
  brand: string;
  fabric: string;
  occasion: string;
  minDiscount: number;
  minRating: number;
  maxPrice: number;
  sortBy: 'popular' | 'price_asc' | 'price_desc' | 'newest' | 'rating';
}

export interface CompareOffer {
  store: string;
  title: string;
  priceNumeric: number | null;
  priceDisplay: string;
  originalPriceNumeric: number | null;
  currency: string;
  discountText: string;
  availability: string;
  url: string | null;
  domain: string;
}

export interface CompareSource {
  url: string;
  title: string;
  domain: string;
}

export interface CompareResponse {
  query: string;
  category: string;
  searchedAt: string;
  summary: string;
  offers: CompareOffer[];
  sources: CompareSource[];
  bestPriceNumeric: number | null;
  highestPriceNumeric: number | null;
}
