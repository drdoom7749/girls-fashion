import React, { useState } from 'react';
import { Minus, Plus, ShoppingBag, Tag, Trash2, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../lib/validation';
import { SafeImage } from './SafeImage';

export const CartDrawer: React.FC = () => {
  const {
    cart,
    products,
    cartOpen,
    setCartOpen,
    cartSubtotal,
    couponDiscount,
    shippingFee,
    payableTotal,
    appliedCoupon,
    setAppliedCoupon,
    coupons,
    updateCartQty,
    updateCartVariant,
    removeFromCart,
    navigate,
    showToast,
  } = useStore();
  const [couponInput, setCouponInput] = useState('');

  if (!cartOpen) return null;

  const freeShipThreshold = 1499;
  const remaining = Math.max(0, freeShipThreshold - (cartSubtotal - couponDiscount));
  const progress = Math.min(100, ((cartSubtotal - couponDiscount) / freeShipThreshold) * 100);

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    const code = couponInput.trim().toUpperCase();
    const found = coupons.find((c) => c.code === code && c.active);
    if (!found) {
      showToast('Coupon code is invalid or expired.', 'error');
      return;
    }
    if (cartSubtotal < found.minOrder) {
      showToast(`Add ${formatINR(found.minOrder - cartSubtotal)} more to unlock ${found.code}.`, 'info');
      return;
    }
    setAppliedCoupon(found);
    setCouponInput('');
    showToast(`Applied ${found.code} (${found.discountPercent}% off)`, 'success');
  };

  return (
    <div className="fixed inset-0 z-50">
      <div
        className="absolute inset-0 bg-[#2D1827]/40 backdrop-blur-[2px]"
        onClick={() => setCartOpen(false)}
      />
      <aside
        aria-label="Shopping Bag"
        className="absolute right-0 top-0 bottom-0 w-full max-w-md bg-[#FFFCFA] shadow-2xl flex flex-col"
      >
        <div className="px-6 py-5 border-b border-[#E9DDE2] flex items-center justify-between">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#3C1F34]">Your Bag</h2>
            <p className="text-xs text-[#6E5666] tabular-nums">
              {cart.reduce((s, i) => s + i.quantity, 0)} item(s)
            </p>
          </div>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            aria-label="Close bag"
            className="p-2 rounded-full hover:bg-[#F5E6EC] text-[#3C1F34] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free shipping indicator */}
        {cart.length > 0 && (
          <div className="px-6 py-3 bg-[#FAF4F6] border-b border-[#E9DDE2]">
            <p className="text-xs text-[#3C1F34] mb-1.5">
              {remaining === 0
                ? 'You unlocked complimentary express delivery.'
                : `Add ${formatINR(remaining)} more for free shipping.`}
            </p>
            <div className="h-1.5 w-full bg-[#E9DDE2] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#3C1F34] rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-4">
              <div className="w-16 h-16 rounded-full bg-[#FAF4F6] flex items-center justify-center text-[#B77D72]">
                <ShoppingBag className="w-7 h-7" strokeWidth={1.5} />
              </div>
              <div>
                <p className="font-display text-2xl text-[#3C1F34]">Your bag is empty</p>
                <p className="text-sm text-[#6E5666] mt-1 max-w-xs">
                  Explore seasonal dresses, velvet cosmetics, and curated gift sets.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setCartOpen(false);
                  navigate('catalog', { filters: { department: 'all' } });
                }}
                className="px-6 py-2.5 rounded-full bg-[#3C1F34] text-white text-sm font-medium hover:bg-[#532C48] cursor-pointer"
              >
                Explore Collection
              </button>
            </div>
          ) : (
            cart.map((item) => {
              const liveProduct = products.find((p) => p.id === item.productId);
              const unitPrice = liveProduct ? liveProduct.price : item.price;
              return (
                <div
                  key={item.key}
                  className="flex gap-3.5 pb-4 border-b border-[#E9DDE2]/80 last:border-b-0"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setCartOpen(false);
                      navigate('product', { productId: item.productId });
                    }}
                    className="shrink-0 cursor-pointer"
                  >
                    <SafeImage
                      src={item.imageUrl}
                      alt={item.name}
                      className="w-20 h-20 rounded-xl object-cover object-top"
                    />
                  </button>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-[11px] uppercase tracking-wider text-[#6E5666] truncate">
                          {item.brand}
                        </p>
                        <p className="text-sm font-medium text-[#2D1827] truncate">
                          {item.name}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.key)}
                        aria-label={`Remove ${item.name}`}
                        className="p-1 text-[#8E7786] hover:text-[#3C1F34] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Inline size/color selectors */}
                    <div className="flex flex-wrap items-center gap-2 mt-2">
                      {liveProduct && liveProduct.sizes.length > 1 ? (
                        <select
                          value={item.size}
                          onChange={(e) => updateCartVariant(item.key, e.target.value, item.color)}
                          aria-label="Select size"
                          className="text-[11px] bg-[#FAF4F6] border border-[#E9DDE2] rounded-lg px-2 py-1 text-[#3C1F34]"
                        >
                          {liveProduct.sizes.map((s) => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                      ) : (
                        <span className="text-[11px] text-[#6E5666]">{item.size}</span>
                      )}
                      {liveProduct && liveProduct.colors.length > 1 ? (
                        <select
                          value={item.color}
                          onChange={(e) => updateCartVariant(item.key, item.size, e.target.value)}
                          aria-label="Select shade or color"
                          className="text-[11px] bg-[#FAF4F6] border border-[#E9DDE2] rounded-lg px-2 py-1 text-[#3C1F34]"
                        >
                          {liveProduct.colors.map((c) => (
                            <option key={c.name} value={c.name}>{c.name}</option>
                          ))}
                        </select>
                      ) : (
                        <span className="text-[11px] text-[#6E5666]">· {item.color}</span>
                      )}
                    </div>

                    <div className="flex items-center justify-between mt-3">
                      <div className="inline-flex items-center rounded-full border border-[#E9DDE2] bg-white">
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.key, item.quantity - 1)}
                          aria-label="Decrease quantity"
                          className="w-7 h-7 flex items-center justify-center text-[#3C1F34] cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-7 text-center text-xs font-medium tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.key, item.quantity + 1)}
                          aria-label="Increase quantity"
                          className="w-7 h-7 flex items-center justify-center text-[#3C1F34] cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                      <span className="text-sm font-semibold text-[#3C1F34] tabular-nums">
                        {formatINR(unitPrice * item.quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {cart.length > 0 && (
          <div className="px-6 py-5 border-t border-[#E9DDE2] bg-[#FAF4F6]/60 space-y-4">
            {/* Coupon Box */}
            <form onSubmit={handleApplyCoupon} className="flex gap-2">
              <div className="relative flex-1">
                <Tag className="w-3.5 h-3.5 text-[#6E5666] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="Coupon code (GLAM10)"
                  className="w-full pl-9 pr-3 py-2 rounded-full bg-white border border-[#E2D2D8] text-xs text-[#3C1F34] uppercase placeholder:normal-case focus:outline-none focus:border-[#3C1F34]"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2 rounded-full border border-[#3C1F34] text-xs font-medium text-[#3C1F34] hover:bg-[#3C1F34] hover:text-white transition-colors cursor-pointer"
              >
                Apply
              </button>
            </form>

            {appliedCoupon && (
              <div className="flex items-center justify-between text-xs text-[#3C1F34]">
                <span>Applied <strong>{appliedCoupon.code}</strong> ({appliedCoupon.discountPercent}% off)</span>
                <button
                  type="button"
                  onClick={() => setAppliedCoupon(null)}
                  className="underline text-[#6E5666] cursor-pointer"
                >
                  Remove
                </button>
              </div>
            )}

            <div className="space-y-1.5 text-sm tabular-nums">
              <div className="flex justify-between text-[#6E5666]">
                <span>Subtotal</span>
                <span>{formatINR(cartSubtotal)}</span>
              </div>
              {couponDiscount > 0 && (
                <div className="flex justify-between text-[#8E4F48]">
                  <span>Coupon Discount</span>
                  <span>-{formatINR(couponDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#6E5666]">
                <span>Delivery</span>
                <span>{shippingFee === 0 ? 'Free' : formatINR(shippingFee)}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-[#E9DDE2] font-semibold text-[#3C1F34]">
                <span>Total Payable</span>
                <span>{formatINR(payableTotal)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setCartOpen(false);
                navigate('checkout');
              }}
              className="w-full py-3.5 rounded-full bg-[#3C1F34] hover:bg-[#532C48] text-white text-sm font-medium transition-colors cursor-pointer"
            >
              Proceed to Checkout · {formatINR(payableTotal)}
            </button>
          </div>
        )}
      </aside>
    </div>
  );
};
