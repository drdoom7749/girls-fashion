import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile as updateAuthProfile,
  type User,
} from 'firebase/auth';
import { ADMIN_EMAIL, auth, googleProvider } from '../lib/firebase';
import {
  addUserWishlistItem,
  clearUserCart,
  ensureUserProfile,
  fetchBanners,
  fetchCoupons,
  fetchFirestoreProducts,
  fetchUserCart,
  fetchUserWishlist,
  removeUserCartItem,
  removeUserWishlistItem,
  updateUserProfile,
  upsertUserCartItem,
} from '../lib/firestoreService';
import { INITIAL_BANNERS, INITIAL_COUPONS, STARTER_CATALOG } from '../data/catalog';
import { sanitizeId } from '../lib/validation';
import { buildPath, parseLocation } from '../lib/routing';
import type {
  AccountTab,
  Banner,
  CartItem,
  Coupon,
  DepartmentId,
  FilterState,
  PageRoute,
  Product,
  UserProfile,
  WishlistItem,
} from '../types/store';

export interface ToastMessage {
  id: number;
  text: string;
  tone: 'info' | 'success' | 'error';
}

export const DEFAULT_FILTERS: FilterState = {
  department: 'all',
  category: 'all',
  search: '',
  size: 'all',
  color: 'all',
  brand: 'all',
  fabric: 'all',
  occasion: 'all',
  minDiscount: 0,
  minRating: 0,
  maxPrice: 12000,
  sortBy: 'popular',
};

const STORAGE_CART_KEY = 'glamora_guest_cart_v1';
const STORAGE_WISH_KEY = 'glamora_guest_wishlist_v1';
const STORAGE_RECENT_KEY = 'glamora_recent_viewed_v1';
const STORAGE_SEARCH_KEY = 'glamora_recent_searches_v1';

interface StoreContextValue {
  route: PageRoute;
  selectedProductId: string | null;
  compareQuery: string;
  setCompareQuery: (q: string) => void;
  openCompare: (query?: string) => void;
  accountTab: AccountTab;
  setAccountTab: (tab: AccountTab) => void;
  quickViewProduct: Product | null;
  setQuickViewProduct: (p: Product | null) => void;
  navigate: (
    route: PageRoute,
    opts?: { productId?: string; filters?: Partial<FilterState>; accountTab?: AccountTab; compareQuery?: string },
  ) => void;
  filters: FilterState;
  setFilters: React.Dispatch<React.SetStateAction<FilterState>>;
  resetFilters: () => void;

  // Data
  products: Product[];
  refreshCatalog: () => Promise<void>;
  coupons: Coupon[];
  refreshCoupons: () => Promise<void>;
  banners: Banner[];
  refreshBanners: () => Promise<void>;

  // Auth & Profile
  user: User | null;
  profile: UserProfile | null;
  authReady: boolean;
  isAdmin: boolean;
  loginWithGoogle: () => Promise<boolean>;
  loginWithEmail: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  registerWithEmail: (name: string, email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  sendPasswordReset: (email: string) => Promise<{ ok: boolean; error?: string }>;
  resendVerificationEmail: () => Promise<{ ok: boolean; error?: string }>;
  logout: () => Promise<void>;
  refreshProfile: (patch: Partial<UserProfile>) => void;
  authModalOpen: boolean;
  authModalMode: 'signin' | 'signup';
  openAuthModal: (mode?: 'signin' | 'signup') => void;
  closeAuthModal: () => void;

  // Cart
  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  appliedCoupon: Coupon | null;
  setAppliedCoupon: (c: Coupon | null) => void;
  couponDiscount: number;
  shippingFee: number;
  payableTotal: number;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  addToCart: (product: Product, size: string, color: string, quantity?: number, openDrawer?: boolean) => void;
  updateCartQty: (key: string, quantity: number) => void;
  updateCartVariant: (key: string, size: string, color: string) => void;
  removeFromCart: (key: string) => void;
  clearCart: () => Promise<void>;

  // Wishlist
  wishlist: WishlistItem[];
  isWishlisted: (productId: string) => boolean;
  toggleWishlist: (product: Product) => void;

  // Search & Recently Viewed
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  recentSearches: string[];
  addRecentSearch: (term: string) => void;
  recentlyViewedIds: string[];
  markViewed: (productId: string) => void;

  // UI Overlays
  infoModalTopic: string | null;
  setInfoModalTopic: (topic: string | null) => void;
  toasts: ToastMessage[];
  showToast: (text: string, tone?: ToastMessage['tone']) => void;
  dismissToast: (id: number) => void;
  promoDismissed: boolean;
  setPromoDismissed: (v: boolean) => void;
  openDepartment: (dept: DepartmentId | 'all' | 'new' | 'trending' | 'budget', category?: string) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initialLoc = useMemo(() => {
    if (typeof window === 'undefined') return { route: 'home' as PageRoute };
    return parseLocation(window.location.pathname, window.location.search);
  }, []);

  const [route, setRoute] = useState<PageRoute>(initialLoc.route);
  const [selectedProductId, setSelectedProductId] = useState<string | null>(initialLoc.productId || null);
  const [compareQuery, setCompareQuery] = useState<string>(initialLoc.compareQuery || '');
  const [accountTab, setAccountTab] = useState<AccountTab>(initialLoc.accountTab || 'wishlist');
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [filters, setFilters] = useState<FilterState>(() =>
    initialLoc.filters ? { ...DEFAULT_FILTERS, ...initialLoc.filters } : DEFAULT_FILTERS,
  );

  const [firestoreProducts, setFirestoreProducts] = useState<Product[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>(INITIAL_COUPONS);
  const [banners, setBanners] = useState<Banner[]>(INITIAL_BANNERS);

  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [cart, setCart] = useState<CartItem[]>(() => readStorage<CartItem[]>(STORAGE_CART_KEY, []));
  const [wishlist, setWishlist] = useState<WishlistItem[]>(() => readStorage<WishlistItem[]>(STORAGE_WISH_KEY, []));
  const [recentlyViewedIds, setRecentlyViewedIds] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_RECENT_KEY, []),
  );
  const [recentSearches, setRecentSearches] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_SEARCH_KEY, ['Satin Dress', 'Velvet Lipstick', 'Organza Kurta']),
  );

  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [cartOpen, setCartOpen] = useState(Boolean(initialLoc.openCart));
  const [searchOpen, setSearchOpen] = useState(false);
  const [infoModalTopic, setInfoModalTopic] = useState<string | null>(null);
  const [promoDismissed, setPromoDismissed] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'signin' | 'signup'>('signin');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const openAuthModal = useCallback((mode: 'signin' | 'signup' = 'signin') => {
    setAuthModalMode(mode);
    setAuthModalOpen(true);
  }, []);

  const closeAuthModal = useCallback(() => {
    setAuthModalOpen(false);
  }, []);

  const showToast = useCallback((text: string, tone: ToastMessage['tone'] = 'info') => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev.slice(-3), { id, text, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const isAdmin = Boolean(
    user && user.emailVerified && user.email && user.email.toLowerCase() === ADMIN_EMAIL.toLowerCase(),
  );

  // Merge Firestore products over starter catalog so live admin edits take precedence,
  // while keeping upgraded local studio photography when Firestore holds an old starter image record
  const products = useMemo(() => {
    const map = new Map<string, Product>();
    for (const p of STARTER_CATALOG) map.set(p.id, p);
    for (const fp of firestoreProducts) {
      const existing = map.get(fp.id);
      if (!fp.active) {
        map.delete(fp.id);
      } else {
        const isStaleStudioImage = Boolean(
          existing &&
            (!fp.imageSource || fp.imageSource === 'GLAMORA Internal Studio Preview') &&
            (!fp.imageUrl || fp.imageUrl.startsWith('/src/assets/images/')),
        );

        const resolvedImageUrl = isStaleStudioImage ? existing!.imageUrl : fp.imageUrl;
        const resolvedImageFocus = isStaleStudioImage ? existing!.imageFocus : fp.imageFocus || existing?.imageFocus;
        const resolvedGallery = isStaleStudioImage ? existing!.gallery : fp.gallery;
        const resolvedImageSource = isStaleStudioImage ? existing!.imageSource : fp.imageSource;
        const resolvedImageLicense = isStaleStudioImage ? existing!.imageLicense : fp.imageLicense;

        const mergedGalleryFrames = isStaleStudioImage
          ? existing!.galleryFrames
          : resolvedGallery && resolvedGallery.length > 0 && (!existing || resolvedImageUrl !== existing.imageUrl || resolvedGallery.join('|') !== (existing.gallery || []).join('|'))
            ? resolvedGallery.map((url, idx) => ({
                url,
                angle: idx === 0 ? 'Primary View' : `Gallery View ${idx + 1}`,
                alt: `${fp.name} view ${idx + 1}`,
                style: 'Studio' as const,
                objectPosition: 'object-top',
              }))
            : existing?.galleryFrames;

        map.set(
          fp.id,
          existing
            ? {
                ...existing,
                ...fp,
                imageUrl: resolvedImageUrl,
                imageFocus: resolvedImageFocus,
                gallery: resolvedGallery,
                galleryFrames: mergedGalleryFrames,
                imageSource: resolvedImageSource,
                imageLicense: resolvedImageLicense,
                source: 'firestore',
              }
            : { ...fp, galleryFrames: mergedGalleryFrames },
        );
      }
    }
    return Array.from(map.values());
  }, [firestoreProducts]);

  const refreshCatalog = useCallback(async () => {
    try {
      const remote = await fetchFirestoreProducts();
      setFirestoreProducts(remote);
    } catch {
      // Keep starter catalog active if rules/network unavailable
    }
  }, []);

  const refreshCoupons = useCallback(async () => {
    try {
      const remote = await fetchCoupons();
      if (remote.length > 0) {
        const merged = new Map<string, Coupon>();
        for (const c of INITIAL_COUPONS) merged.set(c.code, c);
        for (const rc of remote) merged.set(rc.code, rc);
        setCoupons(Array.from(merged.values()));
      }
    } catch {
      // Fallback to initial coupons
    }
  }, []);

  const refreshBanners = useCallback(async () => {
    try {
      const remote = await fetchBanners();
      if (remote.length > 0) {
        setBanners(remote);
      }
    } catch {
      // Fallback to initial banners
    }
  }, []);

  // Load public Firestore overrides once on boot
  useEffect(() => {
    void refreshCatalog();
    void refreshCoupons();
    void refreshBanners();
  }, [refreshCatalog, refreshCoupons, refreshBanners]);

  // Auth listener & Firestore sync
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (!nextUser) {
        setProfile(null);
        setAuthReady(true);
        return;
      }
      try {
        const prof = await ensureUserProfile(nextUser);
        setProfile(prof);
        if (prof.recentlyViewed?.length) {
          setRecentlyViewedIds((prev) => Array.from(new Set([...prof.recentlyViewed!, ...prev])).slice(0, 10));
        }

        const [remoteCart, remoteWish] = await Promise.all([
          fetchUserCart(nextUser.uid),
          fetchUserWishlist(nextUser.uid),
        ]);

        // Merge any guest cart items up to Firestore
        const guestCart = readStorage<CartItem[]>(STORAGE_CART_KEY, []);
        if (guestCart.length > 0) {
          const mergedCart = new Map<string, CartItem>();
          for (const rc of remoteCart) mergedCart.set(rc.key, rc);
          for (const gc of guestCart) {
            if (!mergedCart.has(gc.key)) {
              mergedCart.set(gc.key, gc);
              void upsertUserCartItem(nextUser.uid, gc);
            }
          }
          setCart(Array.from(mergedCart.values()));
          localStorage.removeItem(STORAGE_CART_KEY);
        } else {
          setCart(remoteCart);
        }

        const guestWish = readStorage<WishlistItem[]>(STORAGE_WISH_KEY, []);
        if (guestWish.length > 0) {
          const mergedWish = new Map<string, WishlistItem>();
          for (const rw of remoteWish) mergedWish.set(rw.productId, rw);
          for (const gw of guestWish) {
            if (!mergedWish.has(gw.productId)) {
              mergedWish.set(gw.productId, gw);
              void addUserWishlistItem(nextUser.uid, gw);
            }
          }
          setWishlist(Array.from(mergedWish.values()));
          localStorage.removeItem(STORAGE_WISH_KEY);
        } else {
          setWishlist(remoteWish);
        }
      } catch {
        // Error already logged in handleFirestoreError
      } finally {
        setAuthReady(true);
      }
    });
    return unsub;
  }, []);

  // Persist guest cart/wishlist locally
  useEffect(() => {
    if (!user) {
      localStorage.setItem(STORAGE_CART_KEY, JSON.stringify(cart));
    }
  }, [cart, user]);

  useEffect(() => {
    if (!user) {
      localStorage.setItem(STORAGE_WISH_KEY, JSON.stringify(wishlist));
    }
  }, [wishlist, user]);

  useEffect(() => {
    localStorage.setItem(STORAGE_RECENT_KEY, JSON.stringify(recentlyViewedIds));
  }, [recentlyViewedIds]);

  useEffect(() => {
    localStorage.setItem(STORAGE_SEARCH_KEY, JSON.stringify(recentSearches));
  }, [recentSearches]);

  // Handle browser Back / Forward buttons cleanly
  useEffect(() => {
    const onPopState = () => {
      const parsed = parseLocation(window.location.pathname, window.location.search);
      setRoute(parsed.route);
      if (parsed.productId) setSelectedProductId(parsed.productId);
      if (typeof parsed.compareQuery === 'string') setCompareQuery(parsed.compareQuery);
      if (parsed.filters) setFilters({ ...DEFAULT_FILTERS, ...parsed.filters });
      if (parsed.accountTab) setAccountTab(parsed.accountTab);
      if (parsed.openCart) setCartOpen(true);
      setQuickViewProduct(null);
      window.scrollTo({ top: 0 });
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const pushUrl = useCallback((nextPath: string) => {
    if (typeof window === 'undefined') return;
    const current = window.location.pathname + window.location.search;
    if (current !== nextPath) {
      window.history.pushState(null, '', nextPath);
    }
  }, []);

  const navigate = useCallback(
    (
      nextRoute: PageRoute,
      opts?: { productId?: string; filters?: Partial<FilterState>; accountTab?: AccountTab; compareQuery?: string },
    ) => {
      if (opts?.productId) setSelectedProductId(opts.productId);
      if (typeof opts?.compareQuery === 'string') setCompareQuery(opts.compareQuery);
      if (opts?.filters) {
        setFilters({ ...DEFAULT_FILTERS, ...opts.filters });
      }
      if (opts?.accountTab) setAccountTab(opts.accountTab);
      setRoute(nextRoute);
      setQuickViewProduct(null);
      pushUrl(
        buildPath(nextRoute, {
          productId: opts?.productId ?? selectedProductId,
          filters: opts?.filters,
          accountTab: opts?.accountTab,
          compareQuery: opts?.compareQuery ?? (nextRoute === 'compare' ? compareQuery : undefined),
        }),
      );
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [compareQuery, pushUrl, selectedProductId],
  );

  const openCompare = useCallback(
    (query = '') => {
      const cleaned = query.trim();
      setCompareQuery(cleaned);
      setRoute('compare');
      setQuickViewProduct(null);
      pushUrl(buildPath('compare', { compareQuery: cleaned }));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [pushUrl],
  );

  const openDepartment = useCallback(
    (dept: DepartmentId | 'all' | 'new' | 'trending' | 'budget', category = 'all') => {
      const nextFilters: Partial<FilterState> = { department: dept, category };
      setFilters({ ...DEFAULT_FILTERS, ...nextFilters });
      setRoute('catalog');
      pushUrl(buildPath('catalog', { filters: nextFilters }));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [pushUrl],
  );

  const updateAccountTab = useCallback(
    (nextTab: AccountTab) => {
      setAccountTab(nextTab);
      if (route === 'account') {
        pushUrl(buildPath('account', { accountTab: nextTab }));
      }
    },
    [pushUrl, route],
  );

  const resetFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
  }, []);

  const mapAuthError = (error: unknown): string => {
    const code =
      error && typeof error === 'object' && 'code' in error
        ? String((error as { code?: unknown }).code || '')
        : '';
    switch (code) {
      case 'auth/operation-not-allowed':
        return 'Email & password sign-in is not enabled yet in Firebase Console. Enable it under Authentication → Sign-in method, or use Continue with Google.';
      case 'auth/invalid-credential':
      case 'auth/wrong-password':
      case 'auth/user-not-found':
        return 'Incorrect email or password. Please check your details and try again.';
      case 'auth/email-already-in-use':
        return 'An account with this email already exists. Try signing in instead.';
      case 'auth/invalid-email':
        return 'Please enter a valid email address.';
      case 'auth/weak-password':
        return 'Please choose a password with at least 6 characters.';
      case 'auth/too-many-requests':
        return 'Too many attempts. Please wait a moment and try again.';
      case 'auth/network-request-failed':
        return 'Network issue. Please check your connection and try again.';
      case 'auth/popup-blocked':
        return 'Popup was blocked by your browser. Please allow popups for this site and try again.';
      default:
        return 'Authentication could not be completed. Please try again.';
    }
  };

  const loginWithGoogle = useCallback(async (): Promise<boolean> => {
    try {
      await signInWithPopup(auth, googleProvider);
      setAuthModalOpen(false);
      showToast('Signed in to GLAMORA', 'success');
      return true;
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Unable to sign in.';
      if (!msg.includes('popup-closed-by-user')) {
        showToast(mapAuthError(error), 'error');
      }
      return false;
    }
  }, [showToast]);

  const loginWithEmail = useCallback(
    async (email: string, password: string): Promise<{ ok: boolean; error?: string }> => {
      try {
        await signInWithEmailAndPassword(auth, email.trim(), password);
        setAuthModalOpen(false);
        showToast('Signed in to GLAMORA', 'success');
        return { ok: true };
      } catch (error) {
        return { ok: false, error: mapAuthError(error) };
      }
    },
    [showToast],
  );

  const registerWithEmail = useCallback(
    async (name: string, email: string, password: string): Promise<{ ok: boolean; error?: string }> => {
      try {
        const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
        const cleanName = name.trim();
        if (cleanName) {
          await updateAuthProfile(cred.user, { displayName: cleanName });
        }
        await sendEmailVerification(cred.user).catch(() => {});
        setAuthModalOpen(false);
        showToast('Account created! Check your inbox to verify your email.', 'success');
        return { ok: true };
      } catch (error) {
        return { ok: false, error: mapAuthError(error) };
      }
    },
    [showToast],
  );

  const sendPasswordReset = useCallback(async (email: string): Promise<{ ok: boolean; error?: string }> => {
    try {
      await sendPasswordResetEmail(auth, email.trim());
      showToast('Password reset link sent to your email.', 'success');
      return { ok: true };
    } catch (error) {
      return { ok: false, error: mapAuthError(error) };
    }
  }, [showToast]);

  const resendVerificationEmail = useCallback(async (): Promise<{ ok: boolean; error?: string }> => {
    if (!auth.currentUser) return { ok: false, error: 'Please sign in first.' };
    try {
      await sendEmailVerification(auth.currentUser);
      showToast('Verification email sent. Check your inbox.', 'success');
      return { ok: true };
    } catch (error) {
      return { ok: false, error: mapAuthError(error) };
    }
  }, [showToast]);

  const logout = useCallback(async () => {
    await signOut(auth);
    setCart([]);
    setWishlist([]);
    setAppliedCoupon(null);
    showToast('Signed out safely', 'info');
    setRoute('home');
  }, [showToast]);

  const refreshProfile = useCallback((patch: Partial<UserProfile>) => {
    setProfile((prev) => (prev ? { ...prev, ...patch } : prev));
  }, []);

  // Cart actions
  const addToCart = useCallback(
    (product: Product, size: string, color: string, quantity = 1, openDrawer = true) => {
      const key = sanitizeId(`${product.id}__${size}__${color}`);
      const nextQty = Math.max(1, Math.min(20, quantity));
      let updatedItem: CartItem | null = null;
      setCart((prev) => {
        const idx = prev.findIndex((i) => i.key === key);
        if (idx >= 0) {
          const clone = [...prev];
          updatedItem = { ...clone[idx], quantity: Math.min(20, clone[idx].quantity + nextQty) };
          clone[idx] = updatedItem;
          return clone;
        }
        updatedItem = {
          key,
          productId: product.id,
          name: product.name,
          brand: product.brand,
          price: product.price,
          originalPrice: product.originalPrice,
          imageUrl: product.imageUrl,
          size,
          color,
          quantity: nextQty,
        };
        return [...prev, updatedItem];
      });
      if (user && updatedItem) {
        void upsertUserCartItem(user.uid, updatedItem);
      }
      showToast(`Added ${product.name} to bag`, 'success');
      if (openDrawer) setCartOpen(true);
    },
    [showToast, user],
  );

  const updateCartQty = useCallback(
    (key: string, quantity: number) => {
      if (quantity <= 0) {
        setCart((prev) => prev.filter((i) => i.key !== key));
        if (user) void removeUserCartItem(user.uid, key);
        return;
      }
      const clamped = Math.min(20, quantity);
      let changed: CartItem | null = null;
      setCart((prev) =>
        prev.map((i) => {
          if (i.key === key) {
            changed = { ...i, quantity: clamped };
            return changed;
          }
          return i;
        }),
      );
      if (user && changed) void upsertUserCartItem(user.uid, changed);
    },
    [user],
  );

  const updateCartVariant = useCallback(
    (key: string, size: string, color: string) => {
      let updated: CartItem | null = null;
      setCart((prev) =>
        prev.map((i) => {
          if (i.key === key) {
            updated = { ...i, size, color };
            return updated;
          }
          return i;
        }),
      );
      if (user && updated) void upsertUserCartItem(user.uid, updated);
    },
    [user],
  );

  const removeFromCart = useCallback(
    (key: string) => {
      setCart((prev) => prev.filter((i) => i.key !== key));
      if (user) void removeUserCartItem(user.uid, key);
      showToast('Removed from bag', 'info');
    },
    [showToast, user],
  );

  const clearCart = useCallback(async () => {
    const keys = cart.map((i) => i.key);
    setCart([]);
    setAppliedCoupon(null);
    if (user && keys.length > 0) {
      await clearUserCart(user.uid, keys);
    } else {
      localStorage.removeItem(STORAGE_CART_KEY);
    }
  }, [cart, user]);

  // Wishlist
  const isWishlisted = useCallback(
    (productId: string) => wishlist.some((w) => w.productId === productId),
    [wishlist],
  );

  const toggleWishlist = useCallback(
    (product: Product) => {
      const exists = wishlist.some((w) => w.productId === product.id);
      if (exists) {
        setWishlist((prev) => prev.filter((w) => w.productId !== product.id));
        if (user) void removeUserWishlistItem(user.uid, product.id);
        showToast('Removed from wishlist', 'info');
      } else {
        const item: WishlistItem = {
          productId: product.id,
          name: product.name,
          brand: product.brand,
          price: product.price,
          originalPrice: product.originalPrice,
          imageUrl: product.imageUrl,
        };
        setWishlist((prev) => [item, ...prev]);
        if (user) void addUserWishlistItem(user.uid, item);
        showToast('Saved to wishlist', 'success');
      }
    },
    [showToast, user, wishlist],
  );

  const addRecentSearch = useCallback((term: string) => {
    const clean = term.trim();
    if (!clean) return;
    setRecentSearches((prev) => [clean, ...prev.filter((t) => t.toLowerCase() !== clean.toLowerCase())].slice(0, 6));
  }, []);

  const markViewed = useCallback(
    (productId: string) => {
      setRecentlyViewedIds((prev) => {
        const next = [productId, ...prev.filter((id) => id !== productId)].slice(0, 10);
        if (user && profile?.personalizationConsent) {
          void updateUserProfile(user.uid, { recentlyViewed: next });
        }
        return next;
      });
    },
    [profile?.personalizationConsent, user],
  );

  // Accurate pricing derived from live catalog prices
  const cartCount = useMemo(() => cart.reduce((acc, item) => acc + item.quantity, 0), [cart]);
  const cartSubtotal = useMemo(() => {
    return cart.reduce((sum, item) => {
      const liveProd = products.find((p) => p.id === item.productId);
      const unitPrice = liveProd ? liveProd.price : item.price;
      return sum + unitPrice * item.quantity;
    }, 0);
  }, [cart, products]);

  const couponDiscount = useMemo(() => {
    if (!appliedCoupon || !appliedCoupon.active) return 0;
    if (cartSubtotal < appliedCoupon.minOrder) return 0;
    return Math.min(appliedCoupon.maxDiscount, Math.round((cartSubtotal * appliedCoupon.discountPercent) / 100));
  }, [appliedCoupon, cartSubtotal]);

  const shippingFee = cartSubtotal === 0 ? 0 : cartSubtotal - couponDiscount >= 1499 ? 0 : 99;
  const payableTotal = Math.max(0, cartSubtotal - couponDiscount + shippingFee);

  const value: StoreContextValue = {
    route,
    selectedProductId,
    compareQuery,
    setCompareQuery,
    openCompare,
    accountTab,
    setAccountTab: updateAccountTab,
    quickViewProduct,
    setQuickViewProduct,
    navigate,
    filters,
    setFilters,
    resetFilters,
    products,
    refreshCatalog,
    coupons,
    refreshCoupons,
    banners,
    refreshBanners,
    user,
    profile,
    authReady,
    isAdmin,
    loginWithGoogle,
    loginWithEmail,
    registerWithEmail,
    sendPasswordReset,
    resendVerificationEmail,
    logout,
    refreshProfile,
    authModalOpen,
    authModalMode,
    openAuthModal,
    closeAuthModal,
    cart,
    cartCount,
    cartSubtotal,
    appliedCoupon,
    setAppliedCoupon,
    couponDiscount,
    shippingFee,
    payableTotal,
    cartOpen,
    setCartOpen,
    addToCart,
    updateCartQty,
    updateCartVariant,
    removeFromCart,
    clearCart,
    wishlist,
    isWishlisted,
    toggleWishlist,
    searchOpen,
    setSearchOpen,
    recentSearches,
    addRecentSearch,
    recentlyViewedIds,
    markViewed,
    infoModalTopic,
    setInfoModalTopic,
    toasts,
    showToast,
    dismissToast,
    promoDismissed,
    setPromoDismissed,
    openDepartment,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
