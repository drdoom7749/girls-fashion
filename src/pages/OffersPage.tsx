import React from 'react';
import { Copy, Tag } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../lib/validation';
import { ProductCard } from '../components/ProductCard';

export const OffersPage: React.FC = () => {
  const { coupons, setAppliedCoupon, products, setCartOpen, showToast, openDepartment } = useStore();

  const activeCoupons = coupons.filter((c) => c.active);
  const beautyBundles = products.filter((p) => p.department === 'gifts');
  const discountedFashion = products
    .filter((p) => (p.department === 'clothing' || p.department === 'ethnic') && p.originalPrice > p.price)
    .slice(0, 6);

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 py-10 sm:py-14 space-y-16">
      <div className="rounded-3xl bg-gradient-to-br from-[#F7E8EF] via-[#F2EEF8] to-[#F7F0EA] border border-[#E9DDE2] p-8 sm:p-12">
        <p className="text-xs uppercase tracking-[0.2em] text-[#9C5C54] font-medium mb-2">
          Curated Promotions
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#3C1F34] headline-balance">
          Offers, Coupons &amp; Beauty Combos
        </h1>
        <p className="text-sm text-[#6E5666] mt-3 max-w-xl">
          Apply any active promo code directly to your shopping bag. All offers are configured
          cleanly with minimum order terms displayed upfront.
        </p>
      </div>

      {/* Coupons */}
      <section>
        <h2 className="font-display text-3xl font-semibold text-[#3C1F34] mb-6">
          Active Promo Codes
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {activeCoupons.map((coupon) => (
            <div
              key={coupon.id}
              className="bg-white rounded-2xl p-6 border border-[#E9DDE2] flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold tracking-wider text-[#3C1F34]">
                    <Tag className="w-4 h-4 text-[#B77D72]" />
                    {coupon.code}
                  </span>
                  <span className="text-xs font-semibold text-[#9C5C54] tabular-nums">
                    {coupon.discountPercent}% OFF
                  </span>
                </div>
                <p className="text-sm text-[#5A4252]">{coupon.title}</p>
                <p className="text-xs text-[#8E7786] tabular-nums">
                  Min order {formatINR(coupon.minOrder)} · Max savings {formatINR(coupon.maxDiscount)}
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setAppliedCoupon(coupon);
                    setCartOpen(true);
                    showToast(`Applied ${coupon.code} to your bag`, 'success');
                  }}
                  className="flex-1 py-2 rounded-full bg-[#3C1F34] text-white text-xs font-medium cursor-pointer"
                >
                  Apply to Bag
                </button>
                <button
                  type="button"
                  onClick={() => {
                    void navigator.clipboard?.writeText(coupon.code);
                    showToast(`Copied ${coupon.code}`, 'info');
                  }}
                  aria-label={`Copy ${coupon.code}`}
                  className="w-9 h-9 rounded-full border border-[#E2D2D8] flex items-center justify-center text-[#3C1F34] hover:border-[#3C1F34] cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Beauty Combos */}
      {beautyBundles.length > 0 && (
        <section>
          <div className="flex items-end justify-between mb-6">
            <h2 className="font-display text-3xl font-semibold text-[#3C1F34]">
              Special Beauty Combos &amp; Gift Boxes
            </h2>
            <button
              type="button"
              onClick={() => openDepartment('gifts')}
              className="text-xs font-medium text-[#3C1F34] hover:underline cursor-pointer"
            >
              View Gift Collection
            </button>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {beautyBundles.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Fashion Discounts */}
      <section>
        <div className="flex items-end justify-between mb-6">
          <h2 className="font-display text-3xl font-semibold text-[#3C1F34]">
            Up to 50% Off Fashion &amp; Ethnic
          </h2>
          <button
            type="button"
            onClick={() => openDepartment('clothing')}
            className="text-xs font-medium text-[#3C1F34] hover:underline cursor-pointer"
          >
            Shop All Fashion
          </button>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {discountedFashion.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>
    </div>
  );
};
