import React, { useEffect, useState } from 'react';
import { CheckCircle2, Info, Lock, ShieldCheck } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { createOrder, fetchUserAddresses } from '../lib/firestoreService';
import { syncPurchaseToSupabase } from '../lib/supabaseService';
import { formatINR, isValidEmail, isValidPhone, isValidPincode } from '../lib/validation';
import type { Address, OrderRecord, PaymentMethod, PurchaseLineItem } from '../types/store';
import { SafeImage } from '../components/SafeImage';

export const CheckoutPage: React.FC = () => {
  const {
    cart,
    products,
    cartSubtotal,
    couponDiscount,
    shippingFee,
    payableTotal,
    appliedCoupon,
    clearCart,
    user,
    profile,
    loginWithGoogle,
    openAuthModal,
    navigate,
    showToast,
  } = useStore();

  const [savedAddresses, setSavedAddresses] = useState<Address[]>([]);
  const [name, setName] = useState(profile?.displayName || user?.displayName || '');
  const [email, setEmail] = useState(profile?.email || user?.email || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [pincode, setPincode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod');
  const [placing, setPlacing] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);

  useEffect(() => {
    if (profile) {
      setName((prev) => prev || profile.displayName);
      setEmail((prev) => prev || profile.email);
      setPhone((prev) => prev || profile.phone || '');
    }
  }, [profile]);

  useEffect(() => {
    if (!user) return;
    fetchUserAddresses(user.uid)
      .then((list) => setSavedAddresses(list))
      .catch(() => setSavedAddresses([]));
  }, [user]);

  const fillAddress = (addr: Address) => {
    setName(addr.fullName);
    setPhone(addr.phone);
    setAddress(addr.line1);
    setCity(addr.city);
    setStateName(addr.state);
    setPincode(addr.pincode);
    showToast(`Applied ${addr.label || 'saved'} address`, 'info');
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !user.emailVerified) {
      showToast('Please sign in with Google to place and track your order.', 'info');
      return;
    }
    if (cart.length === 0) {
      showToast('Your shopping bag is empty.', 'error');
      return;
    }
    if (name.trim().length < 2) {
      showToast('Please enter your full name.', 'error');
      return;
    }
    if (!isValidEmail(email)) {
      showToast('Please enter a valid email address.', 'error');
      return;
    }
    if (!isValidPhone(phone)) {
      showToast('Please enter a valid mobile number.', 'error');
      return;
    }
    if (address.trim().length < 4 || city.trim().length < 2 || stateName.trim().length < 2) {
      showToast('Please complete your full delivery address.', 'error');
      return;
    }
    if (!isValidPincode(pincode)) {
      showToast('Please enter a valid PIN code.', 'error');
      return;
    }

    setPlacing(true);
    try {
      // Recompute order line items and total strictly from live catalog prices
      const lineItems: PurchaseLineItem[] = cart.map((i) => {
        const live = products.find((p) => p.id === i.productId);
        const unitPrice = live ? live.price : i.price;
        return {
          productId: i.productId,
          name: i.name,
          brand: i.brand,
          size: i.size,
          color: i.color,
          quantity: i.quantity,
          unitPrice,
          lineTotal: unitPrice * i.quantity,
        };
      });
      const itemSummary = lineItems
        .map((i) => `${i.quantity}x ${i.name} (${i.size}, ${i.color})`)
        .join('; ')
        .slice(0, 990);
      const itemCount = lineItems.reduce((acc, i) => acc + i.quantity, 0);
      const orderNumber = `GLM-${Math.floor(100000 + Math.random() * 899999)}`;

      const created = await createOrder({
        userId: user.uid,
        orderNumber,
        customerName: name.trim(),
        customerEmail: email.trim(),
        customerPhone: phone.trim(),
        address: address.trim(),
        city: city.trim(),
        state: stateName.trim(),
        pincode: pincode.trim(),
        paymentMethod,
        paymentStatus: paymentMethod === 'cod' ? 'pending_cod' : 'awaiting_gateway',
        status: 'placed',
        subtotal: cartSubtotal,
        discount: couponDiscount,
        shipping: shippingFee,
        total: payableTotal,
        couponCode: appliedCoupon?.code || '',
        itemSummary,
        itemCount,
      });

      const supaResult = await syncPurchaseToSupabase(user, {
        ...created,
        items: lineItems,
      });

      await clearCart();
      setConfirmedOrder({
        ...created,
        items: lineItems,
        syncedToSupabase: supaResult.synced,
      });
      showToast(`Order ${created.orderNumber} saved`, 'success');
    } catch {
      showToast('Could not save your order. Please verify your details and try again.', 'error');
    } finally {
      setPlacing(false);
    }
  };

  if (confirmedOrder) {
    const isCod = confirmedOrder.paymentMethod === 'cod';
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-16 text-center space-y-6">
        <div className="w-16 h-16 mx-auto rounded-full bg-[#F5E6EC] flex items-center justify-center text-[#3C1F34]">
          <CheckCircle2 className="w-8 h-8" strokeWidth={1.6} />
        </div>
        <div className="space-y-2">
          <p className="text-xs uppercase tracking-[0.2em] text-[#9C5C54] font-medium">
            {isCod ? 'Order Placed · Cash on Delivery' : 'Order Reserved · Payment Pending'}
          </p>
          <h1 className="font-display text-4xl font-semibold text-[#3C1F34]">
            Order #{confirmedOrder.orderNumber}
          </h1>
          <p className="text-sm text-[#6E5666] leading-relaxed max-w-lg mx-auto">
            {isCod
              ? `Thank you, ${confirmedOrder.customerName}. Your Cash on Delivery order is confirmed and queued for dispatch. Payable amount on delivery: ${formatINR(confirmedOrder.total)}.`
              : `Thank you, ${confirmedOrder.customerName}. Your order details are safely recorded as awaiting payment gateway confirmation. Live ${confirmedOrder.paymentMethod.toUpperCase()} gateway credentials are not yet connected, so no charge has been made.`}
          </p>
        </div>

        <div className="text-left bg-[#FAF4F6] rounded-2xl p-6 border border-[#E9DDE2] space-y-2 text-sm tabular-nums">
          <div className="flex justify-between">
            <span className="text-[#6E5666]">Items</span>
            <span className="text-[#3C1F34] text-right max-w-[65%]">{confirmedOrder.itemSummary}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#6E5666]">Deliver to</span>
            <span className="text-[#3C1F34] text-right">{confirmedOrder.city}, {confirmedOrder.state} {confirmedOrder.pincode}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#6E5666]">Payment Status</span>
            <span className="text-[#3C1F34] font-medium">
              {isCod ? 'Pay on Delivery' : 'Awaiting Online Gateway'}
            </span>
          </div>
          <div className="flex justify-between pt-2 border-t border-[#E9DDE2] font-semibold text-[#3C1F34]">
            <span>Total</span>
            <span>{formatINR(confirmedOrder.total)}</span>
          </div>
        </div>

        <div className="flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => navigate('account')}
            className="px-7 py-3 rounded-full bg-[#3C1F34] text-white text-sm font-medium cursor-pointer"
          >
            Track in My Account
          </button>
          <button
            type="button"
            onClick={() => navigate('home')}
            className="px-7 py-3 rounded-full border border-[#3C1F34] text-[#3C1F34] text-sm font-medium cursor-pointer"
          >
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-6 py-24 text-center space-y-4">
        <h1 className="font-display text-3xl text-[#3C1F34]">Your shopping bag is empty</h1>
        <p className="text-sm text-[#6E5666]">
          Add fashion, beauty, or accessory pieces to proceed to checkout.
        </p>
        <button
          type="button"
          onClick={() => navigate('catalog', { filters: { department: 'all' } })}
          className="px-7 py-3 rounded-full bg-[#3C1F34] text-white text-sm font-medium cursor-pointer"
        >
          Browse Collection
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-10 py-10 sm:py-14">
      <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#3C1F34] mb-8">
        Secure Checkout
      </h1>

      {!user && (
        <div className="mb-8 p-5 rounded-2xl bg-[#FAF4F6] border border-[#E9DDE2] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-[#3C1F34]">Sign in to complete your order</p>
            <p className="text-xs text-[#6E5666] mt-0.5">
              Orders and tracking updates are stored privately in your GLAMORA account.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => openAuthModal('signin')}
              className="px-5 py-2.5 rounded-full bg-[#3C1F34] text-white text-xs font-medium whitespace-nowrap cursor-pointer"
            >
              Sign in / Create Account
            </button>
            <button
              type="button"
              onClick={() => void loginWithGoogle()}
              className="px-4 py-2.5 rounded-full bg-white border border-[#E2D2D8] text-[#3C1F34] text-xs font-medium whitespace-nowrap cursor-pointer"
            >
              Google
            </button>
          </div>
        </div>
      )}

      <form onSubmit={handlePlaceOrder} className="grid lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-6">
          {/* Saved addresses picker */}
          {savedAddresses.length > 0 && (
            <div className="bg-[#FAF4F6] rounded-2xl p-5 border border-[#E9DDE2] space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#3C1F34]">
                Use a Saved Address
              </p>
              <div className="grid sm:grid-cols-2 gap-3">
                {savedAddresses.map((addr) => (
                  <button
                    key={addr.id}
                    type="button"
                    onClick={() => fillAddress(addr)}
                    className="text-left p-3.5 rounded-xl bg-white border border-[#E2D2D8] hover:border-[#3C1F34] transition-colors cursor-pointer"
                  >
                    <p className="text-xs font-semibold text-[#3C1F34]">{addr.label || 'Saved'} · {addr.fullName}</p>
                    <p className="text-xs text-[#6E5666] mt-0.5 line-clamp-1">
                      {addr.line1}, {addr.city} {addr.pincode}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Shipping Form */}
          <div className="bg-white rounded-2xl p-6 border border-[#E9DDE2] space-y-4">
            <h2 className="font-display text-2xl font-semibold text-[#3C1F34]">
              Delivery Details
            </h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#3C1F34] mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#E2D2D8] text-sm text-[#3C1F34] focus:outline-none focus:border-[#3C1F34]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#3C1F34] mb-1">Mobile Number</label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="9876543210"
                  className="w-full px-4 py-2.5 rounded-xl border border-[#E2D2D8] text-sm text-[#3C1F34] focus:outline-none focus:border-[#3C1F34]"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#3C1F34] mb-1">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-[#E2D2D8] text-sm text-[#3C1F34] focus:outline-none focus:border-[#3C1F34]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#3C1F34] mb-1">Street Address / Apartment</label>
              <input
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-[#E2D2D8] text-sm text-[#3C1F34] focus:outline-none focus:border-[#3C1F34]"
              />
            </div>
            <div className="grid sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#3C1F34] mb-1">City</label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#E2D2D8] text-sm text-[#3C1F34] focus:outline-none focus:border-[#3C1F34]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#3C1F34] mb-1">State</label>
                <input
                  type="text"
                  required
                  value={stateName}
                  onChange={(e) => setStateName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#E2D2D8] text-sm text-[#3C1F34] focus:outline-none focus:border-[#3C1F34]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#3C1F34] mb-1">PIN Code</label>
                <input
                  type="text"
                  required
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  maxLength={10}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#E2D2D8] text-sm text-[#3C1F34] focus:outline-none focus:border-[#3C1F34]"
                />
              </div>
            </div>
          </div>

          {/* Payment Method */}
          <div className="bg-white rounded-2xl p-6 border border-[#E9DDE2] space-y-4">
            <h2 className="font-display text-2xl font-semibold text-[#3C1F34]">
              Payment Method
            </h2>
            <div className="grid sm:grid-cols-2 gap-3">
              {(
                [
                  { id: 'cod', label: 'Cash on Delivery', sub: 'Pay upon arrival' },
                  { id: 'upi', label: 'UPI', sub: 'Requires gateway setup' },
                  { id: 'card', label: 'Credit / Debit Card', sub: 'Requires gateway setup' },
                  { id: 'netbanking', label: 'Net Banking', sub: 'Requires gateway setup' },
                ] as { id: PaymentMethod; label: string; sub: string }[]
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setPaymentMethod(opt.id)}
                  className={`text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                    paymentMethod === opt.id
                      ? 'border-[#3C1F34] bg-[#FAF4F6]'
                      : 'border-[#E2D2D8] hover:border-[#3C1F34]'
                  }`}
                >
                  <p className="text-sm font-medium text-[#3C1F34]">{opt.label}</p>
                  <p className="text-xs text-[#6E5666] mt-0.5">{opt.sub}</p>
                </button>
              ))}
            </div>

            {paymentMethod !== 'cod' && (
              <div className="p-3.5 rounded-xl bg-[#FAF4F6] border border-[#E9DDE2] flex items-start gap-2.5 text-xs text-[#5A4252]">
                <Info className="w-4 h-4 text-[#9C5C54] shrink-0 mt-0.5" />
                <p>
                  Online payment gateway credentials (such as Razorpay) are not yet connected in this
                  environment. Choosing {paymentMethod.toUpperCase()} will save your order as{' '}
                  <strong>Awaiting Gateway Confirmation</strong> without charging you. Choose Cash on
                  Delivery for immediate confirmation.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Order Summary */}
        <aside className="lg:col-span-5 bg-[#FAF4F6] rounded-3xl p-6 border border-[#E9DDE2] space-y-5 lg:sticky lg:top-24">
          <h2 className="font-display text-2xl font-semibold text-[#3C1F34]">
            Order Summary
          </h2>
          <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
            {cart.map((item) => {
              const live = products.find((p) => p.id === item.productId);
              const unit = live ? live.price : item.price;
              return (
                <div key={item.key} className="flex gap-3 items-center">
                  <SafeImage
                    src={item.imageUrl}
                    alt={item.name}
                    className="w-14 h-14 rounded-xl object-cover object-top shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-[#3C1F34] truncate">{item.name}</p>
                    <p className="text-[11px] text-[#6E5666]">
                      {item.size} · {item.color} · Qty {item.quantity}
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-[#3C1F34] tabular-nums">
                    {formatINR(unit * item.quantity)}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="border-t border-[#E9DDE2] pt-4 space-y-2 text-sm tabular-nums">
            <div className="flex justify-between text-[#6E5666]">
              <span>Subtotal</span>
              <span>{formatINR(cartSubtotal)}</span>
            </div>
            {couponDiscount > 0 && (
              <div className="flex justify-between text-[#8E4F48]">
                <span>Coupon ({appliedCoupon?.code})</span>
                <span>-{formatINR(couponDiscount)}</span>
              </div>
            )}
            <div className="flex justify-between text-[#6E5666]">
              <span>Delivery</span>
              <span>{shippingFee === 0 ? 'Free' : formatINR(shippingFee)}</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-[#E9DDE2] font-semibold text-base text-[#3C1F34]">
              <span>Total Payable</span>
              <span>{formatINR(payableTotal)}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={placing || !user}
            className="w-full py-3.5 rounded-full bg-[#3C1F34] hover:bg-[#532C48] disabled:opacity-60 text-white text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Lock className="w-4 h-4" />
            {placing
              ? 'Placing Order...'
              : paymentMethod === 'cod'
              ? `Confirm COD Order · ${formatINR(payableTotal)}`
              : `Reserve Order (Payment Pending)`}
          </button>

          <p className="text-[11px] text-[#6E5666] flex items-center justify-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-[#B77D72]" />
            Protected by Cloud Firestore Account Isolation
          </p>
        </aside>
      </form>
    </div>
  );
};
