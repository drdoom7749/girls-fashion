import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { db, handleFirestoreError, OperationType } from './firebase';
import { clampStr, isValidCouponCode, sanitizeId } from './validation';
import type {
  Address,
  Banner,
  CartItem,
  Coupon,
  NewsletterRecord,
  OrderRecord,
  OrderStatus,
  Product,
  ReviewRecord,
  UserProfile,
  WishlistItem,
} from '../types/store';

function toDate(value: unknown): Date | null {
  if (!value) return null;
  if (typeof value === 'object' && value !== null && 'toDate' in value && typeof (value as { toDate: () => Date }).toDate === 'function') {
    return (value as { toDate: () => Date }).toDate();
  }
  return null;
}

export async function ensureUserProfile(user: User): Promise<UserProfile> {
  const path = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const data = snap.data();
      return {
        uid: user.uid,
        displayName: String(data.displayName || user.displayName || 'GLAMORA Guest'),
        email: String(data.email || user.email || ''),
        phone: typeof data.phone === 'string' ? data.phone : '',
        photoUrl: typeof data.photoUrl === 'string' ? data.photoUrl : user.photoURL || '',
        role: 'customer',
        stylePreference: typeof data.stylePreference === 'string' ? data.stylePreference : '',
        personalizationConsent: Boolean(data.personalizationConsent),
        recentlyViewed: Array.isArray(data.recentlyViewed) ? data.recentlyViewed.slice(0, 12) : [],
      };
    }

    const newProfile = {
      uid: user.uid,
      displayName: clampStr(user.displayName || 'GLAMORA Member', 100),
      email: clampStr(user.email || '', 150),
      phone: '',
      photoUrl: clampStr(user.photoURL || '', 500),
      role: 'customer' as const,
      stylePreference: '',
      personalizationConsent: false,
      recentlyViewed: [] as string[],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(ref, newProfile);
    return {
      uid: user.uid,
      displayName: newProfile.displayName,
      email: newProfile.email,
      phone: '',
      photoUrl: newProfile.photoUrl,
      role: 'customer',
      stylePreference: '',
      personalizationConsent: false,
      recentlyViewed: [],
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateUserProfile(
  uid: string,
  patch: Partial<Pick<UserProfile, 'displayName' | 'phone' | 'stylePreference' | 'personalizationConsent' | 'recentlyViewed'>>,
): Promise<void> {
  const path = `users/${uid}`;
  const ref = doc(db, 'users', uid);
  const payload: Record<string, unknown> = { updatedAt: serverTimestamp() };
  if (patch.displayName !== undefined) payload.displayName = clampStr(patch.displayName, 100) || 'GLAMORA Member';
  if (patch.phone !== undefined) payload.phone = clampStr(patch.phone, 24);
  if (patch.stylePreference !== undefined) payload.stylePreference = clampStr(patch.stylePreference, 60);
  if (patch.personalizationConsent !== undefined) payload.personalizationConsent = Boolean(patch.personalizationConsent);
  if (patch.recentlyViewed !== undefined) payload.recentlyViewed = patch.recentlyViewed.slice(0, 12).map((id) => sanitizeId(id));

  try {
    await updateDoc(ref, payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// Public catalog reads (bounded for quota safety)
export async function fetchFirestoreProducts(): Promise<Product[]> {
  const path = 'products';
  try {
    const snap = await getDocs(query(collection(db, path), limit(100)));
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        name: String(data.name || ''),
        brand: String(data.brand || ''),
        department: data.department,
        category: String(data.category || ''),
        price: Number(data.price || 0),
        originalPrice: Number(data.originalPrice || data.price || 0),
        rating: Number(data.rating ?? 4.7),
        reviewCount: Number(data.reviewCount ?? 0),
        stock: Number(data.stock ?? 0),
        description: String(data.description || ''),
        fabric: typeof data.fabric === 'string' ? data.fabric : undefined,
        occasion: typeof data.occasion === 'string' ? data.occasion : undefined,
        imageUrl: String(data.imageUrl || ''),
        gallery:
          Array.isArray(data.galleryUrls) && data.galleryUrls.length > 0
            ? data.galleryUrls.map(String)
            : undefined,
        imageSource: typeof data.imageSource === 'string' ? data.imageSource : undefined,
        imageLicense: typeof data.imageLicense === 'string' ? data.imageLicense : undefined,
        collectionTag: typeof data.collectionTag === 'string' ? data.collectionTag : undefined,
        active: Boolean(data.active),
        sizes: Array.isArray(data.sizes) && data.sizes.length ? data.sizes.map(String) : ['Free Size'],
        colors:
          Array.isArray(data.colors) && data.colors.length
            ? data.colors.map((c: string) => {
                const [name, hex] = String(c).split('|');
                return { name: name || 'Rose', hex: hex || '#E3BCC0' };
              })
            : [{ name: 'Signature Blush', hex: '#E3BCC0' }],
        source: 'firestore' as const,
      } satisfies Product;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveFirestoreProduct(product: Omit<Product, 'source'>): Promise<void> {
  const safeId = sanitizeId(product.id, `prod_${Date.now()}`);
  const path = `products/${safeId}`;
  const ref = doc(db, 'products', safeId);
  try {
    const existingSnap = await getDoc(ref);
    const price = Math.max(0, Math.round(Number(product.price) || 0));
    const originalPrice = Math.max(price, Math.round(Number(product.originalPrice) || price));
    const cleanGallery = (product.gallery || [])
      .map((u) => clampStr(u, 500))
      .filter(Boolean)
      .slice(0, 8);
    const payload = {
      name: clampStr(product.name, 120),
      brand: clampStr(product.brand, 80),
      department: product.department,
      category: clampStr(product.category, 60),
      price,
      originalPrice,
      rating: Math.min(5, Math.max(0, Number(product.rating || 4.8))),
      reviewCount: Math.max(0, Math.round(Number(product.reviewCount || 0))),
      stock: Math.max(0, Math.round(Number(product.stock || 0))),
      description: clampStr(product.description, 1200),
      fabric: clampStr(product.fabric || '', 80),
      occasion: clampStr(product.occasion || '', 60),
      imageUrl: clampStr(product.imageUrl, 500),
      galleryUrls: cleanGallery,
      imageSource: clampStr(product.imageSource || 'Admin Uploaded Asset', 120),
      imageLicense: clampStr(product.imageLicense || 'Verify licensing prior to publication.', 240),
      collectionTag: clampStr(product.collectionTag || '', 60),
      active: Boolean(product.active),
      sizes: product.sizes.slice(0, 15).map((s) => clampStr(s, 30)),
      colors: product.colors.slice(0, 15).map((c) => clampStr(`${c.name}|${c.hex}`, 60)),
      createdAt: existingSnap.exists() ? existingSnap.data().createdAt : serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(ref, payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteFirestoreProduct(productId: string): Promise<void> {
  const path = `products/${productId}`;
  try {
    await deleteDoc(doc(db, 'products', sanitizeId(productId)));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function seedStarterProductsBatch(products: Product[]): Promise<void> {
  const slice = products.slice(0, 8);
  const path = 'products';
  try {
    const batch = writeBatch(db);
    for (const p of slice) {
      const ref = doc(db, 'products', sanitizeId(p.id));
      const price = Math.max(0, Math.round(p.price));
      const originalPrice = Math.max(price, Math.round(p.originalPrice));
      batch.set(ref, {
        name: clampStr(p.name, 120),
        brand: clampStr(p.brand, 80),
        department: p.department,
        category: clampStr(p.category, 60),
        price,
        originalPrice,
        rating: p.rating,
        reviewCount: p.reviewCount,
        stock: p.stock,
        description: clampStr(p.description, 1200),
        fabric: clampStr(p.fabric || '', 80),
        occasion: clampStr(p.occasion || '', 60),
        imageUrl: clampStr(p.imageUrl, 500),
        galleryUrls: (p.gallery || [p.imageUrl]).slice(0, 8).map((u) => clampStr(u, 500)),
        imageSource: clampStr(p.imageSource || 'GLAMORA Internal Studio Preview', 120),
        imageLicense: clampStr(
          p.imageLicense || 'Synthetic studio preview — replace with licensed photography via Admin Media Library.',
          240,
        ),
        collectionTag: clampStr(p.collectionTag || '', 60),
        active: true,
        sizes: p.sizes.slice(0, 15).map((s) => clampStr(s, 30)),
        colors: p.colors.slice(0, 15).map((c) => clampStr(`${c.name}|${c.hex}`, 60)),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// Coupons
export async function fetchCoupons(): Promise<Coupon[]> {
  const path = 'coupons';
  try {
    const snap = await getDocs(query(collection(db, path), limit(30)));
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        code: String(data.code || d.id),
        title: String(data.title || ''),
        discountPercent: Number(data.discountPercent || 10),
        maxDiscount: Number(data.maxDiscount || 500),
        minOrder: Number(data.minOrder || 0),
        active: Boolean(data.active),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveCoupon(coupon: Coupon): Promise<void> {
  const code = clampStr(coupon.code.toUpperCase(), 32);
  if (!isValidCouponCode(code)) {
    throw new Error('Coupon code must contain only uppercase letters, digits, underscores, or hyphens.');
  }
  const path = `coupons/${code}`;
  try {
    await setDoc(doc(db, 'coupons', code), {
      code,
      title: clampStr(coupon.title, 100),
      discountPercent: Math.min(90, Math.max(1, Math.round(coupon.discountPercent))),
      maxDiscount: Math.min(50000, Math.max(0, Math.round(coupon.maxDiscount))),
      minOrder: Math.min(100000, Math.max(0, Math.round(coupon.minOrder))),
      active: Boolean(coupon.active),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteCoupon(code: string): Promise<void> {
  const path = `coupons/${code}`;
  try {
    await deleteDoc(doc(db, 'coupons', sanitizeId(code)));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// Banners
export async function fetchBanners(): Promise<Banner[]> {
  const path = 'banners';
  try {
    const snap = await getDocs(query(collection(db, path), limit(20)));
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        title: String(data.title || ''),
        subtitle: String(data.subtitle || ''),
        code: typeof data.code === 'string' ? data.code : '',
        active: Boolean(data.active),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveBanner(banner: Banner): Promise<void> {
  const safeId = sanitizeId(banner.id, `banner_${Date.now()}`);
  const path = `banners/${safeId}`;
  try {
    await setDoc(doc(db, 'banners', safeId), {
      title: clampStr(banner.title, 100),
      subtitle: clampStr(banner.subtitle, 240),
      code: clampStr(banner.code || '', 32),
      active: Boolean(banner.active),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteBanner(id: string): Promise<void> {
  const path = `banners/${id}`;
  try {
    await deleteDoc(doc(db, 'banners', sanitizeId(id)));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// Cart & Wishlist
export async function fetchUserCart(uid: string): Promise<CartItem[]> {
  const path = `users/${uid}/cart`;
  try {
    const snap = await getDocs(query(collection(db, path), limit(50)));
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        key: d.id,
        productId: String(data.productId || ''),
        name: String(data.name || ''),
        brand: String(data.brand || ''),
        price: Number(data.price || 0),
        originalPrice: Number(data.originalPrice || data.price || 0),
        imageUrl: String(data.imageUrl || ''),
        size: String(data.size || ''),
        color: String(data.color || ''),
        quantity: Number(data.quantity || 1),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function upsertUserCartItem(uid: string, item: CartItem): Promise<void> {
  const safeKey = sanitizeId(item.key);
  const path = `users/${uid}/cart/${safeKey}`;
  try {
    await setDoc(doc(db, 'users', uid, 'cart', safeKey), {
      userId: uid,
      productId: sanitizeId(item.productId),
      name: clampStr(item.name, 120),
      brand: clampStr(item.brand, 80),
      price: Math.max(0, Math.round(item.price)),
      originalPrice: Math.max(0, Math.round(item.originalPrice)),
      imageUrl: clampStr(item.imageUrl, 500),
      size: clampStr(item.size, 40),
      color: clampStr(item.color, 40),
      quantity: Math.min(20, Math.max(1, Math.round(item.quantity))),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function removeUserCartItem(uid: string, key: string): Promise<void> {
  const safeKey = sanitizeId(key);
  const path = `users/${uid}/cart/${safeKey}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'cart', safeKey));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function clearUserCart(uid: string, keys: string[]): Promise<void> {
  const path = `users/${uid}/cart`;
  try {
    const batch = writeBatch(db);
    for (const k of keys) {
      batch.delete(doc(db, 'users', uid, 'cart', sanitizeId(k)));
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchUserWishlist(uid: string): Promise<WishlistItem[]> {
  const path = `users/${uid}/wishlist`;
  try {
    const snap = await getDocs(query(collection(db, path), limit(50)));
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        productId: String(data.productId || d.id),
        name: String(data.name || ''),
        brand: String(data.brand || ''),
        price: Number(data.price || 0),
        originalPrice: Number(data.originalPrice || data.price || 0),
        imageUrl: String(data.imageUrl || ''),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function addUserWishlistItem(uid: string, item: WishlistItem): Promise<void> {
  const safeId = sanitizeId(item.productId);
  const path = `users/${uid}/wishlist/${safeId}`;
  try {
    await setDoc(doc(db, 'users', uid, 'wishlist', safeId), {
      userId: uid,
      productId: safeId,
      name: clampStr(item.name, 120),
      brand: clampStr(item.brand, 80),
      price: Math.max(0, Math.round(item.price)),
      originalPrice: Math.max(0, Math.round(item.originalPrice)),
      imageUrl: clampStr(item.imageUrl, 500),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function removeUserWishlistItem(uid: string, productId: string): Promise<void> {
  const safeId = sanitizeId(productId);
  const path = `users/${uid}/wishlist/${safeId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'wishlist', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// Addresses
export async function fetchUserAddresses(uid: string): Promise<Address[]> {
  const path = `users/${uid}/addresses`;
  try {
    const snap = await getDocs(query(collection(db, path), limit(20)));
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        userId: String(data.userId || uid),
        fullName: String(data.fullName || ''),
        phone: String(data.phone || ''),
        line1: String(data.line1 || ''),
        city: String(data.city || ''),
        state: String(data.state || ''),
        pincode: String(data.pincode || ''),
        label: typeof data.label === 'string' ? data.label : 'Home',
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveUserAddress(uid: string, address: Omit<Address, 'id' | 'userId'> & { id?: string }): Promise<string> {
  const id = sanitizeId(address.id || `addr_${Date.now()}`);
  const path = `users/${uid}/addresses/${id}`;
  try {
    await setDoc(doc(db, 'users', uid, 'addresses', id), {
      userId: uid,
      fullName: clampStr(address.fullName, 100),
      phone: clampStr(address.phone, 24),
      line1: clampStr(address.line1, 200),
      city: clampStr(address.city, 80),
      state: clampStr(address.state, 80),
      pincode: clampStr(address.pincode, 12),
      label: clampStr(address.label || 'Home', 32),
      createdAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteUserAddress(uid: string, id: string): Promise<void> {
  const path = `users/${uid}/addresses/${id}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'addresses', sanitizeId(id)));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// Orders
export async function createOrder(
  order: Omit<OrderRecord, 'id' | 'createdAt'>,
): Promise<OrderRecord> {
  const id = sanitizeId(`ord_${Date.now()}_${Math.floor(Math.random() * 1000)}`);
  const path = `orders/${id}`;
  const subtotal = Math.max(0, Math.round(order.subtotal));
  const discount = Math.min(subtotal, Math.max(0, Math.round(order.discount)));
  const shipping = Math.max(0, Math.round(order.shipping));
  const total = Math.max(0, subtotal - discount + shipping);
  try {
    await setDoc(doc(db, 'orders', id), {
      userId: order.userId,
      orderNumber: clampStr(order.orderNumber, 32),
      customerName: clampStr(order.customerName, 100),
      customerEmail: clampStr(order.customerEmail, 150),
      customerPhone: clampStr(order.customerPhone, 24),
      address: clampStr(order.address, 250),
      city: clampStr(order.city, 80),
      state: clampStr(order.state, 80),
      pincode: clampStr(order.pincode, 12),
      paymentMethod: order.paymentMethod,
      paymentStatus: order.paymentMethod === 'cod' ? 'pending_cod' : 'awaiting_gateway',
      status: 'placed',
      subtotal,
      discount,
      shipping,
      total,
      couponCode: clampStr(order.couponCode || '', 32),
      itemSummary: clampStr(order.itemSummary, 1000),
      itemCount: Math.max(1, Math.min(100, Math.round(order.itemCount))),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return { ...order, id, subtotal, discount, shipping, total, createdAt: new Date() };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchUserOrders(uid: string): Promise<OrderRecord[]> {
  const path = 'orders';
  try {
    const q = query(collection(db, path), where('userId', '==', uid), limit(50));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => mapOrder(d.id, d.data()))
      .sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllOrders(): Promise<OrderRecord[]> {
  const path = 'orders';
  try {
    const snap = await getDocs(query(collection(db, path), orderBy('createdAt', 'desc'), limit(100)));
    return snap.docs.map((d) => mapOrder(d.id, d.data()));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

function mapOrder(id: string, data: Record<string, unknown>): OrderRecord {
  return {
    id,
    userId: String(data.userId || ''),
    orderNumber: String(data.orderNumber || id),
    customerName: String(data.customerName || ''),
    customerEmail: String(data.customerEmail || ''),
    customerPhone: String(data.customerPhone || ''),
    address: String(data.address || ''),
    city: String(data.city || ''),
    state: String(data.state || ''),
    pincode: String(data.pincode || ''),
    paymentMethod: (data.paymentMethod as OrderRecord['paymentMethod']) || 'cod',
    paymentStatus: (data.paymentStatus as OrderRecord['paymentStatus']) || 'pending_cod',
    status: (data.status as OrderStatus) || 'placed',
    subtotal: Number(data.subtotal || 0),
    discount: Number(data.discount || 0),
    shipping: Number(data.shipping || 0),
    total: Number(data.total || 0),
    couponCode: typeof data.couponCode === 'string' ? data.couponCode : '',
    itemSummary: String(data.itemSummary || ''),
    itemCount: Number(data.itemCount || 1),
    createdAt: toDate(data.createdAt),
  };
}

export async function updateOrderStatus(orderId: string, status: OrderStatus): Promise<void> {
  const path = `orders/${orderId}`;
  try {
    await updateDoc(doc(db, 'orders', sanitizeId(orderId)), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// Reviews
export async function fetchProductReviews(productId: string): Promise<ReviewRecord[]> {
  const path = 'reviews';
  try {
    const q = query(collection(db, path), where('productId', '==', sanitizeId(productId)), limit(50));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => mapReview(d.id, d.data()))
      .sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllReviews(): Promise<ReviewRecord[]> {
  const path = 'reviews';
  try {
    const snap = await getDocs(query(collection(db, path), limit(100)));
    return snap.docs
      .map((d) => mapReview(d.id, d.data()))
      .sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

function mapReview(id: string, data: Record<string, unknown>): ReviewRecord {
  return {
    id,
    userId: String(data.userId || ''),
    productId: String(data.productId || ''),
    authorName: String(data.authorName || 'Customer'),
    rating: Number(data.rating || 5),
    title: String(data.title || ''),
    comment: String(data.comment || ''),
    createdAt: toDate(data.createdAt),
  };
}

export async function createReview(review: Omit<ReviewRecord, 'id' | 'createdAt'>): Promise<ReviewRecord> {
  const id = sanitizeId(`rev_${Date.now()}_${Math.floor(Math.random() * 1000)}`);
  const path = `reviews/${id}`;
  try {
    await setDoc(doc(db, 'reviews', id), {
      userId: review.userId,
      productId: sanitizeId(review.productId),
      authorName: clampStr(review.authorName, 80),
      rating: Math.min(5, Math.max(1, Math.round(review.rating))),
      title: clampStr(review.title, 120),
      comment: clampStr(review.comment, 1000),
      createdAt: serverTimestamp(),
    });
    return { ...review, id, createdAt: new Date() };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteReview(reviewId: string): Promise<void> {
  const path = `reviews/${reviewId}`;
  try {
    await deleteDoc(doc(db, 'reviews', sanitizeId(reviewId)));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// Admin-only collections
export async function fetchAllUsers(): Promise<UserProfile[]> {
  const path = 'users';
  try {
    const snap = await getDocs(query(collection(db, path), limit(100)));
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        uid: d.id,
        displayName: String(data.displayName || ''),
        email: String(data.email || ''),
        phone: typeof data.phone === 'string' ? data.phone : '',
        stylePreference: typeof data.stylePreference === 'string' ? data.stylePreference : '',
        personalizationConsent: Boolean(data.personalizationConsent),
        role: 'customer',
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function subscribeNewsletter(email: string, uid?: string): Promise<void> {
  const id = sanitizeId(`sub_${email.toLowerCase().replace(/[^a-z0-9]/g, '_')}`).slice(0, 120);
  const path = `newsletter/${id}`;
  try {
    const payload: Record<string, unknown> = {
      email: clampStr(email.toLowerCase(), 150),
      createdAt: serverTimestamp(),
    };
    if (uid) payload.userId = sanitizeId(uid);
    await setDoc(doc(db, 'newsletter', id), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchNewsletterSubscribers(): Promise<NewsletterRecord[]> {
  const path = 'newsletter';
  try {
    const snap = await getDocs(query(collection(db, path), limit(100)));
    return snap.docs.map((d) => ({
      id: d.id,
      email: String(d.data().email || ''),
      createdAt: toDate(d.data().createdAt),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}
