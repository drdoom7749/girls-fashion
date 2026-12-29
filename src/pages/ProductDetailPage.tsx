import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Heart,
  Minus,
  Plus,
  RotateCcw,
  Ruler,
  Scale,
  ShoppingBag,
  Star,
  Trash2,
  Truck,
  X,
  ZoomIn,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { createReview, deleteReview, fetchProductReviews } from '../lib/firestoreService';
import { calcDiscountPercent, formatINR, isValidPincode } from '../lib/validation';
import type { ReviewRecord } from '../types/store';
import { SafeImage } from '../components/SafeImage';
import { ProductCard } from '../components/ProductCard';

export const ProductDetailPage: React.FC = () => {
  const {
    products,
    selectedProductId,
    navigate,
    openCompare,
    openDepartment,
    addToCart,
    isWishlisted,
    toggleWishlist,
    markViewed,
    user,
    isAdmin,
    showToast,
  } = useStore();

  const product = useMemo(
    () => products.find((p) => p.id === selectedProductId) || products[0],
    [products, selectedProductId],
  );

  const galleryFrames = useMemo(() => {
    if (product.galleryFrames && product.galleryFrames.length > 0) {
      return product.galleryFrames;
    }
    const urls = product.gallery?.length ? product.gallery : [product.imageUrl];
    return urls.map((url, idx) => ({
      url,
      angle: idx === 0 ? 'Primary View' : `View ${idx + 1}`,
      alt: `${product.name} view ${idx + 1}`,
      style: 'Studio' as const,
      objectPosition: product.imageFocus || 'object-top',
    }));
  }, [product]);

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [selectedSize, setSelectedSize] = useState(product.sizes[0] || 'Free Size');
  const [selectedColor, setSelectedColor] = useState(product.colors[0]?.name || 'Default');
  const [quantity, setQuantity] = useState(1);
  const [pincode, setPincode] = useState('');
  const [pinResult, setPinResult] = useState<string | null>(null);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);

  // Reviews backed by Firestore
  const [reviews, setReviews] = useState<ReviewRecord[]>([]);
  const [loadingReviews, setLoadingReviews] = useState(false);
  const [revRating, setRevRating] = useState(5);
  const [revTitle, setRevTitle] = useState('');
  const [revComment, setRevComment] = useState('');
  const [submittingRev, setSubmittingRev] = useState(false);

  useEffect(() => {
    setActiveImageIdx(0);
    setZoomed(false);
    setSelectedSize(product.sizes[0] || 'Free Size');
    setSelectedColor(product.colors[0]?.name || 'Default');
    setQuantity(1);
    markViewed(product.id);
  }, [product.id, product.sizes, product.colors, markViewed]);

  useEffect(() => {
    let cancelled = false;
    setLoadingReviews(true);
    fetchProductReviews(product.id)
      .then((list) => {
        if (!cancelled) setReviews(list);
      })
      .catch(() => {
        if (!cancelled) setReviews([]);
      })
      .finally(() => {
        if (!cancelled) setLoadingReviews(false);
      });
    return () => {
      cancelled = true;
    };
  }, [product.id]);

  const discount = calcDiscountPercent(product.price, product.originalPrice);
  const saved = isWishlisted(product.id);

  const completeLook = useMemo(() => {
    if (!product.completeLookIds?.length) return [];
    return product.completeLookIds
      .map((id) => products.find((p) => p.id === id))
      .filter((p): p is NonNullable<typeof p> => Boolean(p));
  }, [product.completeLookIds, products]);

  const similarProducts = useMemo(
    () =>
      products
        .filter((p) => p.id !== product.id && p.department === product.department)
        .slice(0, 3),
    [product, products],
  );

  const handleCheckPin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidPincode(pincode)) {
      setPinResult('Please enter a valid 6-digit Indian PIN code.');
      return;
    }
    const prefix = Number(pincode.slice(0, 1));
    const eta = prefix <= 4 ? '2–4 business days' : '4–6 business days';
    setPinResult(`Delivery available to ${pincode}. Estimated arrival in ${eta}. Cash on Delivery eligible.`);
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !user.emailVerified) {
      showToast('Please sign in with Google to submit a verified review.', 'info');
      navigate('account');
      return;
    }
    if (revTitle.trim().length < 2 || revComment.trim().length < 4) {
      showToast('Please add a brief headline and comment.', 'error');
      return;
    }
    setSubmittingRev(true);
    try {
      const created = await createReview({
        userId: user.uid,
        productId: product.id,
        authorName: user.displayName || 'GLAMORA Customer',
        rating: revRating,
        title: revTitle.trim(),
        comment: revComment.trim(),
      });
      setReviews((prev) => [created, ...prev]);
      setRevTitle('');
      setRevComment('');
      setRevRating(5);
      showToast('Thank you for sharing your review.', 'success');
    } catch {
      showToast('Could not submit review right now.', 'error');
    } finally {
      setSubmittingRev(false);
    }
  };

  const handleDeleteReview = async (id: string) => {
    try {
      await deleteReview(id);
      setReviews((prev) => prev.filter((r) => r.id !== id));
      showToast('Review deleted', 'info');
    } catch {
      showToast('Could not delete review.', 'error');
    }
  };

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 py-8 sm:py-12 pb-28 lg:pb-16">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="text-xs text-[#6E5666] flex flex-wrap items-center gap-2 mb-8">
        <button type="button" onClick={() => navigate('home')} className="hover:text-[#3C1F34] cursor-pointer">
          Home
        </button>
        <span>/</span>
        <button
          type="button"
          onClick={() => openDepartment(product.department)}
          className="capitalize hover:text-[#3C1F34] cursor-pointer"
        >
          {product.department}
        </button>
        <span>/</span>
        <span className="text-[#3C1F34] font-medium truncate">{product.name}</span>
      </nav>

      {/* Main Split: Sticky Gallery Left + Contiguous Purchase Module Right */}
      <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        <div className="lg:col-span-7 space-y-4 lg:sticky lg:top-24">
          <div
            onClick={() => setZoomed((z) => !z)}
            className="relative aspect-[4/5] max-h-[720px] w-full rounded-3xl overflow-hidden bg-[#FAF4F6] border border-[#E9DDE2] cursor-zoom-in"
          >
            <SafeImage
              src={galleryFrames[activeImageIdx]?.url || product.imageUrl}
              alt={galleryFrames[activeImageIdx]?.alt || product.name}
              className={`w-full h-full object-cover ${galleryFrames[activeImageIdx]?.objectPosition || 'object-top'} transition-transform duration-300 ${
                zoomed ? 'scale-150 cursor-zoom-out' : 'scale-100'
              }`}
            />
            <div className="absolute top-4 left-4 text-[11px] font-medium bg-white/90 backdrop-blur-sm text-[#3C1F34] px-3 py-1 rounded-full">
              {galleryFrames[activeImageIdx]?.angle || 'Primary View'}
            </div>
            <span className="absolute bottom-4 right-4 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/90 text-[11px] font-medium text-[#3C1F34]">
              <ZoomIn className="w-3.5 h-3.5" />
              {zoomed ? 'Click to reset' : 'Click to zoom'}
            </span>
          </div>

          {galleryFrames.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-1">
              {galleryFrames.map((frame, i) => (
                <button
                  key={`${frame.url}_${i}`}
                  type="button"
                  onClick={() => {
                    setActiveImageIdx(i);
                    setZoomed(false);
                  }}
                  className={`shrink-0 w-24 rounded-xl overflow-hidden border-2 cursor-pointer transition-all text-left bg-white ${
                    activeImageIdx === i ? 'border-[#3C1F34]' : 'border-[#E9DDE2] opacity-80 hover:opacity-100'
                  }`}
                >
                  <div className="aspect-[4/5] w-full bg-[#FAF4F6] overflow-hidden">
                    <SafeImage
                      src={frame.url}
                      alt={frame.alt}
                      className={`w-full h-full object-cover ${frame.objectPosition || 'object-top'}`}
                    />
                  </div>
                  <p className="text-[10px] font-medium text-[#5A4252] px-1.5 py-1 truncate">
                    {frame.style}
                  </p>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Purchase Module */}
        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-2 border-b border-[#E9DDE2] pb-6">
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#9C5C54]">
              {product.brand} · {product.category}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#3C1F34] leading-tight">
              {product.name}
            </h1>
            <div className="flex items-center gap-3 text-xs text-[#6E5666] tabular-nums pt-1">
              <span className="inline-flex items-center gap-1 font-semibold text-[#3C1F34]">
                <Star className="w-3.5 h-3.5 text-[#B77D72]" fill="#B77D72" />
                {product.rating.toFixed(1)}
              </span>
              <span>·</span>
              <span>{product.reviewCount + reviews.length} ratings</span>
              <span>·</span>
              <span>{product.stock > 0 ? 'In stock' : 'Out of stock'}</span>
            </div>

            <div className="flex items-baseline gap-3 pt-3 tabular-nums">
              <span className="text-2xl font-semibold text-[#3C1F34]">{formatINR(product.price)}</span>
              {product.originalPrice > product.price && (
                <>
                  <span className="text-base text-[#8E7786] line-through">{formatINR(product.originalPrice)}</span>
                  <span className="text-sm font-medium text-[#9C5C54]">{discount}% off</span>
                </>
              )}
            </div>
            <p className="text-xs text-[#6E5666]">Inclusive of all taxes</p>
          </div>

          {/* Shade / Color Selector */}
          <div className="space-y-2.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#3C1F34]">
              Color / Shade: <span className="font-normal normal-case text-[#6E5666]">{selectedColor}</span>
            </p>
            <div className="flex flex-wrap gap-2.5">
              {product.colors.map((c) => (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => setSelectedColor(c.name)}
                  className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs transition-colors cursor-pointer ${
                    selectedColor === c.name
                      ? 'border-[#3C1F34] bg-[#FAF4F6] text-[#3C1F34] font-medium'
                      : 'border-[#E2D2D8] text-[#5A4252] hover:border-[#3C1F34]'
                  }`}
                >
                  <span
                    className="w-3.5 h-3.5 rounded-full border border-black/15"
                    style={{ backgroundColor: c.hex }}
                  />
                  {c.name}
                </button>
              ))}
            </div>
          </div>

          {/* Size Selector + Guide */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#3C1F34]">
                Select Size
              </p>
              <button
                type="button"
                onClick={() => setSizeGuideOpen(true)}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#6E5666] hover:text-[#3C1F34] underline cursor-pointer"
              >
                <Ruler className="w-3.5 h-3.5" /> Size Guide
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {product.sizes.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSelectedSize(s)}
                  className={`px-4 py-2 rounded-full border text-xs font-medium transition-colors cursor-pointer ${
                    selectedSize === s
                      ? 'bg-[#3C1F34] border-[#3C1F34] text-white'
                      : 'border-[#E2D2D8] text-[#3C1F34] hover:border-[#3C1F34]'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Quantity & Actions */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <div className="inline-flex items-center rounded-full border border-[#E2D2D8] bg-white">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="w-10 h-11 flex items-center justify-center text-[#3C1F34] cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="w-8 text-center text-sm font-medium tabular-nums">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                aria-label="Increase quantity"
                className="w-10 h-11 flex items-center justify-center text-[#3C1F34] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => addToCart(product, selectedSize, selectedColor, quantity, true)}
              className="flex-1 min-w-[160px] py-3 px-6 rounded-full bg-[#3C1F34] hover:bg-[#532C48] text-white text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" /> Add to Bag
            </button>

            <button
              type="button"
              onClick={() => toggleWishlist(product)}
              aria-label="Save to wishlist"
              className={`w-11 h-11 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
                saved
                  ? 'bg-[#3C1F34] border-[#3C1F34] text-white'
                  : 'border-[#E2D2D8] text-[#3C1F34] hover:border-[#3C1F34]'
              }`}
            >
              <Heart className="w-4 h-4" fill={saved ? 'currentColor' : 'none'} />
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              addToCart(product, selectedSize, selectedColor, quantity, false);
              navigate('checkout');
            }}
            className="w-full py-3 rounded-full border border-[#3C1F34] text-[#3C1F34] hover:bg-[#FAF4F6] text-sm font-medium transition-colors cursor-pointer"
          >
            Buy Now
          </button>

          <button
            type="button"
            onClick={() => openCompare(`${product.brand} ${product.name}`.trim())}
            className="w-full py-2.5 rounded-full bg-[#FAF1F4] hover:bg-[#F3E2E8] border border-[#E5CFD7] text-[#3C1F34] text-xs font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Scale className="w-3.5 h-3.5 text-[#9C5C54]" />
            Compare Live Prices Across Stores
          </button>

          {/* Delivery PIN Check */}
          <div className="bg-[#FAF4F6] rounded-2xl p-4 space-y-2.5 border border-[#E9DDE2]">
            <p className="text-xs font-semibold text-[#3C1F34] inline-flex items-center gap-1.5">
              <Truck className="w-4 h-4 text-[#B77D72]" /> Check Delivery Availability
            </p>
            <form onSubmit={handleCheckPin} className="flex gap-2">
              <input
                type="text"
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                placeholder="Enter PIN code (e.g. 400001)"
                maxLength={10}
                className="flex-1 px-3.5 py-2 rounded-full bg-white border border-[#E2D2D8] text-xs text-[#3C1F34] focus:outline-none focus:border-[#3C1F34]"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-full bg-white border border-[#3C1F34] text-xs font-medium text-[#3C1F34] cursor-pointer"
              >
                Check
              </button>
            </form>
            {pinResult && (
              <p className="text-xs text-[#5A4252] flex items-start gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#9C5C54] shrink-0 mt-0.5" />
                {pinResult}
              </p>
            )}
            <div className="flex items-center gap-2 text-xs text-[#6E5666] pt-1">
              <RotateCcw className="w-3.5 h-3.5 text-[#B77D72]" />
              <span>14-day easy returns &amp; size exchanges on apparel &amp; footwear</span>
            </div>
          </div>

          {/* Description & Specs */}
          <div className="space-y-4 pt-2">
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[#3C1F34] mb-1.5">
                Product Details
              </h2>
              <p className="text-sm text-[#6E5666] leading-relaxed">{product.description}</p>
            </div>
            {product.specs && product.specs.length > 0 && (
              <dl className="divide-y divide-[#E9DDE2] border-y border-[#E9DDE2] text-sm">
                {product.specs.map((spec) => (
                  <div key={spec.label} className="py-2.5 flex justify-between gap-4">
                    <dt className="text-[#6E5666]">{spec.label}</dt>
                    <dd className="text-[#3C1F34] font-medium text-right">{spec.value}</dd>
                  </div>
                ))}
              </dl>
            )}
            <div className="text-[11px] text-[#6E5666] leading-relaxed pt-1">
              <span className="font-medium text-[#3C1F34]">Photography:</span>{' '}
              {product.imageSource || 'GLAMORA Internal Studio Preview'}
              {' · '}
              <span>
                {product.imageLicense ||
                  'Studio preview asset — replace with licensed photography via Admin Media Library.'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Complete the Look */}
      {completeLook.length > 0 && (
        <section className="mt-20 pt-14 border-t border-[#E9DDE2]">
          <p className="text-xs uppercase tracking-[0.18em] text-[#9C5C54] font-medium mb-1">
            Styling Edit
          </p>
          <h2 className="font-display text-3xl font-semibold text-[#3C1F34] mb-8">
            Complete the Look
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {completeLook.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}

      {/* Customer Reviews (Firestore-backed) */}
      <section className="mt-20 pt-14 border-t border-[#E9DDE2]">
        <div className="grid lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5 space-y-4">
            <h2 className="font-display text-3xl font-semibold text-[#3C1F34]">
              Customer Reviews
            </h2>
            <p className="text-sm text-[#6E5666]">
              Share your experience with fit, fabric, shade payoff, or skincare results.
            </p>
            <form onSubmit={handleSubmitReview} className="bg-[#FAF4F6] rounded-2xl p-5 border border-[#E9DDE2] space-y-3">
              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setRevRating(n)}
                    aria-label={`Rate ${n} stars`}
                    className="p-1 cursor-pointer"
                  >
                    <Star
                      className={`w-5 h-5 ${n <= revRating ? 'text-[#B77D72]' : 'text-[#D6C2CC]'}`}
                      fill={n <= revRating ? '#B77D72' : 'none'}
                    />
                  </button>
                ))}
              </div>
              <input
                type="text"
                value={revTitle}
                onChange={(e) => setRevTitle(e.target.value)}
                placeholder="Review headline"
                maxLength={120}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E2D2D8] text-sm text-[#3C1F34]"
              />
              <textarea
                value={revComment}
                onChange={(e) => setRevComment(e.target.value)}
                placeholder="Write your honest thoughts..."
                rows={3}
                maxLength={1000}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E2D2D8] text-sm text-[#3C1F34]"
              />
              <button
                type="submit"
                disabled={submittingRev}
                className="w-full py-2.5 rounded-full bg-[#3C1F34] hover:bg-[#532C48] disabled:opacity-60 text-white text-xs font-medium cursor-pointer"
              >
                {submittingRev ? 'Posting...' : user ? 'Post Review' : 'Sign in to Review'}
              </button>
            </form>
          </div>

          <div className="lg:col-span-7 space-y-4">
            {loadingReviews ? (
              <div className="space-y-3">
                <div className="h-24 rounded-2xl bg-[#FAF4F6] animate-pulse" />
                <div className="h-24 rounded-2xl bg-[#FAF4F6] animate-pulse" />
              </div>
            ) : reviews.length === 0 ? (
              <div className="py-12 px-6 text-center rounded-2xl bg-[#FAF4F6]/60 border border-[#E9DDE2]">
                <p className="font-display text-2xl text-[#3C1F34]">Be the first to review</p>
                <p className="text-sm text-[#6E5666] mt-1">
                  Your feedback helps fellow GLAMORA shoppers choose the right fit and shade.
                </p>
              </div>
            ) : (
              reviews.map((rev) => (
                <article key={rev.id} className="p-5 rounded-2xl bg-white border border-[#E9DDE2] space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-1 mb-1">
                        {Array.from({ length: rev.rating }).map((_, i) => (
                          <Star key={i} className="w-3.5 h-3.5 text-[#B77D72]" fill="#B77D72" />
                        ))}
                      </div>
                      <h3 className="text-sm font-semibold text-[#3C1F34]">{rev.title}</h3>
                    </div>
                    {(isAdmin || (user && user.uid === rev.userId)) && (
                      <button
                        type="button"
                        onClick={() => handleDeleteReview(rev.id)}
                        aria-label="Delete review"
                        className="p-1.5 text-[#8E7786] hover:text-[#9C3E3E] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                  <p className="text-sm text-[#6E5666] leading-relaxed">{rev.comment}</p>
                  <p className="text-xs text-[#8E7786]">
                    {rev.authorName}
                    {rev.createdAt ? ` · ${rev.createdAt.toLocaleDateString('en-IN')}` : ''}
                  </p>
                </article>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Similar Products */}
      {similarProducts.length > 0 && (
        <section className="mt-20 pt-14 border-t border-[#E9DDE2]">
          <h2 className="font-display text-3xl font-semibold text-[#3C1F34] mb-8">
            You May Also Love
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {similarProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Mobile Sticky Bottom Add-to-Bag Bar */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-[#FFFCFA]/95 backdrop-blur-md border-t border-[#E9DDE2] px-4 py-3 flex items-center justify-between gap-3">
        <div className="tabular-nums">
          <p className="text-xs text-[#6E5666] truncate max-w-[140px]">{product.name}</p>
          <p className="text-sm font-semibold text-[#3C1F34]">{formatINR(product.price)}</p>
        </div>
        <button
          type="button"
          onClick={() => addToCart(product, selectedSize, selectedColor, quantity, true)}
          className="px-6 py-2.5 rounded-full bg-[#3C1F34] text-white text-xs font-medium cursor-pointer"
        >
          Add to Bag
        </button>
      </div>

      {/* Size Guide Modal */}
      {sizeGuideOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-[#2D1827]/45 backdrop-blur-sm" onClick={() => setSizeGuideOpen(false)} />
          <div className="relative w-full max-w-lg bg-[#FFFCFA] rounded-3xl p-6 shadow-2xl border border-[#E9DDE2] space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-2xl text-[#3C1F34]">Size Guide (Inches)</h3>
              <button type="button" onClick={() => setSizeGuideOpen(false)} className="p-2 rounded-full hover:bg-[#F5E6EC] cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left tabular-nums">
                <thead>
                  <tr className="border-b border-[#E9DDE2] text-[#6E5666]">
                    <th className="py-2 pr-3">Size</th>
                    <th className="py-2 px-3">Bust</th>
                    <th className="py-2 px-3">Waist</th>
                    <th className="py-2 pl-3">Hips</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E9DDE2]/60 text-[#3C1F34]">
                  {[
                    ['XS', '32"', '25"', '35"'],
                    ['S', '34"', '27"', '37"'],
                    ['M', '36"', '29"', '39"'],
                    ['L', '38"', '31"', '41"'],
                    ['XL', '41"', '34"', '44"'],
                    ['XXL', '44"', '37"', '47"'],
                  ].map((row) => (
                    <tr key={row[0]}>
                      <td className="py-2 pr-3 font-semibold">{row[0]}</td>
                      <td className="py-2 px-3">{row[1]}</td>
                      <td className="py-2 px-3">{row[2]}</td>
                      <td className="py-2 pl-3">{row[3]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
