import React, { useEffect, useState } from 'react';
import { Heart, LogOut, MapPin, Package, ShoppingBag, Trash2, User as UserIcon } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  deleteUserAddress,
  fetchUserAddresses,
  fetchUserOrders,
  saveUserAddress,
  updateOrderStatus,
  updateUserProfile,
} from '../lib/firestoreService';
import {
  fetchSupabaseUserPurchases,
  mergeOrders,
  updateSupabasePurchaseStatus,
} from '../lib/supabaseService';
import { formatINR, isValidPhone, isValidPincode } from '../lib/validation';
import type { Address, OrderRecord } from '../types/store';
import { SafeImage } from '../components/SafeImage';
import { ProductCard } from '../components/ProductCard';

export const AccountPage: React.FC = () => {
  const {
    user,
    profile,
    isAdmin,
    accountTab: tab,
    setAccountTab: setTab,
    loginWithGoogle,
    logout,
    refreshProfile,
    wishlist,
    products,
    addToCart,
    toggleWishlist,
    recentlyViewedIds,
    navigate,
    showToast,
  } = useStore();

  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);

  // Profile edit state
  const [displayName, setDisplayName] = useState('');
  const [phone, setPhone] = useState('');
  const [consent, setConsent] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);

  // New address state
  const [addrLabel, setAddrLabel] = useState('Home');
  const [addrName, setAddrName] = useState('');
  const [addrPhone, setAddrPhone] = useState('');
  const [addrLine, setAddrLine] = useState('');
  const [addrCity, setAddrCity] = useState('');
  const [addrState, setAddrState] = useState('');
  const [addrPin, setAddrPin] = useState('');

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.displayName);
      setPhone(profile.phone || '');
      setConsent(Boolean(profile.personalizationConsent));
      setAddrName((prev) => prev || profile.displayName);
    }
  }, [profile]);

  useEffect(() => {
    if (!user) return;
    setLoadingOrders(true);
    Promise.all([
      fetchUserOrders(user.uid),
      fetchSupabaseUserPurchases(user),
      fetchUserAddresses(user.uid),
    ])
      .then(([ord, supaRes, addr]) => {
        setOrders(mergeOrders(ord, supaRes.purchases));
        setAddresses(addr);
      })
      .catch(() => {})
      .finally(() => setLoadingOrders(false));
  }, [user]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSavingProfile(true);
    try {
      await updateUserProfile(user.uid, {
        displayName: displayName.trim(),
        phone: phone.trim(),
        personalizationConsent: consent,
      });
      refreshProfile({
        displayName: displayName.trim(),
        phone: phone.trim(),
        personalizationConsent: consent,
      });
      showToast('Profile preferences updated', 'success');
    } catch {
      showToast('Could not save profile changes.', 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!isValidPhone(addrPhone) || !isValidPincode(addrPin)) {
      showToast('Please enter a valid mobile number and PIN code.', 'error');
      return;
    }
    try {
      const id = await saveUserAddress(user.uid, {
        label: addrLabel,
        fullName: addrName,
        phone: addrPhone,
        line1: addrLine,
        city: addrCity,
        state: addrState,
        pincode: addrPin,
      });
      setAddresses((prev) => [
        { id, userId: user.uid, label: addrLabel, fullName: addrName, phone: addrPhone, line1: addrLine, city: addrCity, state: addrState, pincode: addrPin },
        ...prev,
      ]);
      setAddrLine('');
      setAddrCity('');
      setAddrState('');
      setAddrPin('');
      showToast('Address saved', 'success');
    } catch {
      showToast('Could not save address.', 'error');
    }
  };

  const handleCancelOrder = async (orderId: string) => {
    try {
      await updateOrderStatus(orderId, 'cancelled');
      if (user) {
        void updateSupabasePurchaseStatus(user, orderId, 'cancelled');
      }
      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status: 'cancelled' } : o)));
      showToast('Order cancelled', 'info');
    } catch {
      showToast('Only newly placed orders can be cancelled.', 'error');
    }
  };

  const recentProducts = recentlyViewedIds
    .map((id) => products.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  if (!user) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 space-y-12">
        <div className="bg-gradient-to-br from-[#F7E8EF] via-[#F2EEF8] to-[#F7F0EA] rounded-3xl p-8 sm:p-12 border border-[#E9DDE2] text-center space-y-5">
          <div className="w-14 h-14 mx-auto rounded-full bg-white flex items-center justify-center text-[#3C1F34]">
            <UserIcon className="w-6 h-6" strokeWidth={1.6} />
          </div>
          <h1 className="font-display text-4xl font-semibold text-[#3C1F34]">
            Welcome to GLAMORA
          </h1>
          <p className="text-sm text-[#6E5666] max-w-md mx-auto leading-relaxed">
            Sign in with Google to save your wishlist across devices, keep shipping addresses ready,
            track orders, and personalize your style edit.
          </p>
          <button
            type="button"
            onClick={() => void loginWithGoogle()}
            className="px-8 py-3 rounded-full bg-[#3C1F34] hover:bg-[#532C48] text-white text-sm font-medium transition-colors cursor-pointer"
          >
            Sign in with Google
          </button>
          <p className="text-[11px] text-[#6E5666]">
            Email &amp; password sign-in is disabled by default; enable it in Firebase Authentication if desired.
          </p>
        </div>

        {/* Guest Wishlist still accessible */}
        {wishlist.length > 0 && (
          <div className="space-y-4">
            <h2 className="font-display text-2xl text-[#3C1F34]">Saved on This Device ({wishlist.length})</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              {wishlist.map((w) => {
                const live = products.find((p) => p.id === w.productId);
                return (
                  <div key={w.productId} className="flex gap-3 p-3 rounded-2xl bg-white border border-[#E9DDE2]">
                    <SafeImage src={w.imageUrl} alt={w.name} className="w-20 h-20 rounded-xl object-cover object-top" />
                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <p className="text-[11px] uppercase text-[#6E5666]">{w.brand}</p>
                        <p className="text-sm font-medium text-[#3C1F34] truncate">{w.name}</p>
                        <p className="text-xs font-semibold tabular-nums text-[#3C1F34]">{formatINR(w.price)}</p>
                      </div>
                      <div className="flex gap-2">
                        {live && (
                          <button
                            type="button"
                            onClick={() => addToCart(live, live.sizes[0] || 'Free Size', live.colors[0]?.name || 'Default', 1, true)}
                            className="text-xs font-medium text-[#3C1F34] underline cursor-pointer"
                          >
                            Move to bag
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 py-10 sm:py-14">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E9DDE2] mb-8">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-[#9C5C54] font-medium">
            {isAdmin ? 'Member & Administrator' : 'My Account'}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#3C1F34]">
            Hello, {profile?.displayName || user.displayName}
          </h1>
          <p className="text-xs text-[#6E5666] mt-0.5">
            {user.email}
            {profile?.stylePreference ? ` · Aesthetic: ${profile.stylePreference}` : ''}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {isAdmin && (
            <button
              type="button"
              onClick={() => navigate('admin')}
              className="px-5 py-2.5 rounded-full bg-[#3C1F34] text-white text-xs font-medium cursor-pointer"
            >
              Open Admin Panel
            </button>
          )}
          <button
            type="button"
            onClick={() => void logout()}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-[#E2D2D8] text-xs font-medium text-[#3C1F34] hover:border-[#3C1F34] cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" /> Sign out
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-8">
        {(
          [
            { id: 'wishlist', label: `Wishlist (${wishlist.length})`, icon: Heart },
            { id: 'orders', label: `Orders (${orders.length})`, icon: Package },
            { id: 'addresses', label: `Addresses (${addresses.length})`, icon: MapPin },
            { id: 'profile', label: 'Profile & Privacy', icon: UserIcon },
            { id: 'recent', label: 'Recently Viewed', icon: ShoppingBag },
          ] as { id: typeof tab; label: string; icon: typeof Heart }[]
        ).map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                tab === item.id
                  ? 'bg-[#3C1F34] text-white'
                  : 'bg-white border border-[#E9DDE2] text-[#5A4252] hover:border-[#3C1F34]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Wishlist */}
      {tab === 'wishlist' && (
        wishlist.length === 0 ? (
          <div className="py-16 text-center bg-[#FAF4F6]/60 rounded-3xl border border-[#E9DDE2] space-y-3">
            <Heart className="w-7 h-7 mx-auto text-[#B77D72]" strokeWidth={1.5} />
            <h2 className="font-display text-2xl text-[#3C1F34]">Your wishlist is empty</h2>
            <p className="text-sm text-[#6E5666]">Save dresses, serums, and bags while you browse.</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {wishlist.map((w) => {
              const live = products.find((p) => p.id === w.productId);
              return (
                <div key={w.productId} className="bg-white rounded-2xl border border-[#E9DDE2] overflow-hidden flex flex-col">
                  <SafeImage src={w.imageUrl} alt={w.name} className="aspect-[4/3] w-full object-cover object-top" />
                  <div className="p-4 flex flex-col flex-1 gap-2">
                    <p className="text-[11px] uppercase tracking-wider text-[#6E5666]">{w.brand}</p>
                    <h3 className="text-sm font-semibold text-[#3C1F34]">{w.name}</h3>
                    <p className="text-sm font-semibold tabular-nums text-[#3C1F34]">{formatINR(w.price)}</p>
                    <div className="mt-auto pt-2 flex gap-2">
                      {live && (
                        <button
                          type="button"
                          onClick={() => addToCart(live, live.sizes[0] || 'Free Size', live.colors[0]?.name || 'Default', 1, true)}
                          className="flex-1 py-2 rounded-full bg-[#3C1F34] text-white text-xs font-medium cursor-pointer"
                        >
                          Move to Bag
                        </button>
                      )}
                      {live && (
                        <button
                          type="button"
                          onClick={() => toggleWishlist(live)}
                          aria-label="Remove from wishlist"
                          className="w-9 h-9 rounded-full border border-[#E2D2D8] flex items-center justify-center text-[#6E5666] hover:text-[#9C3E3E] cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )
      )}

      {/* Orders */}
      {tab === 'orders' && (
        loadingOrders ? (
          <div className="space-y-3">
            <div className="h-24 rounded-2xl bg-[#FAF4F6] animate-pulse" />
          </div>
        ) : orders.length === 0 ? (
          <div className="py-16 text-center bg-[#FAF4F6]/60 rounded-3xl border border-[#E9DDE2] space-y-3">
            <Package className="w-7 h-7 mx-auto text-[#B77D72]" strokeWidth={1.5} />
            <h2 className="font-display text-2xl text-[#3C1F34]">No orders yet</h2>
            <p className="text-sm text-[#6E5666]">Your completed and pending orders will appear here.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((ord) => (
              <div key={ord.id} className="bg-white rounded-2xl p-6 border border-[#E9DDE2] space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-[#3C1F34] tabular-nums">Order #{ord.orderNumber}</p>
                    <p className="text-xs text-[#6E5666]">
                      Status: <strong className="capitalize text-[#3C1F34]">{ord.status}</strong>
                      {' · '}
                      Payment: {ord.paymentStatus === 'pending_cod' ? 'Cash on Delivery' : ord.paymentStatus === 'paid_verified' ? 'Paid' : 'Awaiting Gateway'}
                    </p>
                  </div>
                  <div className="text-right tabular-nums">
                    <p className="text-base font-semibold text-[#3C1F34]">{formatINR(ord.total)}</p>
                    {ord.createdAt && <p className="text-xs text-[#8E7786]">{ord.createdAt.toLocaleDateString('en-IN')}</p>}
                  </div>
                </div>
                <p className="text-xs text-[#6E5666]">{ord.itemSummary}</p>
                <p className="text-xs text-[#8E7786]">Ship to: {ord.address}, {ord.city}, {ord.state} {ord.pincode}</p>
                {ord.status === 'placed' && (
                  <button
                    type="button"
                    onClick={() => void handleCancelOrder(ord.id)}
                    className="text-xs font-medium text-[#9C3E3E] underline cursor-pointer"
                  >
                    Cancel Order
                  </button>
                )}
              </div>
            ))}
          </div>
        )
      )}

      {/* Addresses */}
      {tab === 'addresses' && (
        <div className="grid lg:grid-cols-12 gap-8">
          <form onSubmit={handleAddAddress} className="lg:col-span-5 bg-[#FAF4F6] rounded-2xl p-6 border border-[#E9DDE2] space-y-3">
            <h2 className="font-display text-2xl text-[#3C1F34]">Add Delivery Address</h2>
            <input type="text" value={addrLabel} onChange={(e) => setAddrLabel(e.target.value)} placeholder="Label (Home, Office)" className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#E2D2D8] text-sm" />
            <input type="text" required value={addrName} onChange={(e) => setAddrName(e.target.value)} placeholder="Full Name" className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#E2D2D8] text-sm" />
            <input type="tel" required value={addrPhone} onChange={(e) => setAddrPhone(e.target.value)} placeholder="Mobile Number" className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#E2D2D8] text-sm" />
            <input type="text" required value={addrLine} onChange={(e) => setAddrLine(e.target.value)} placeholder="Street Address" className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#E2D2D8] text-sm" />
            <div className="grid grid-cols-3 gap-2">
              <input type="text" required value={addrCity} onChange={(e) => setAddrCity(e.target.value)} placeholder="City" className="px-3 py-2 rounded-xl bg-white border border-[#E2D2D8] text-sm" />
              <input type="text" required value={addrState} onChange={(e) => setAddrState(e.target.value)} placeholder="State" className="px-3 py-2 rounded-xl bg-white border border-[#E2D2D8] text-sm" />
              <input type="text" required value={addrPin} onChange={(e) => setAddrPin(e.target.value)} placeholder="PIN" className="px-3 py-2 rounded-xl bg-white border border-[#E2D2D8] text-sm" />
            </div>
            <button type="submit" className="w-full py-2.5 rounded-full bg-[#3C1F34] text-white text-xs font-medium cursor-pointer">
              Save Address
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {addresses.length === 0 ? (
              <p className="text-sm text-[#6E5666] py-8">No saved addresses yet.</p>
            ) : (
              addresses.map((a) => (
                <div key={a.id} className="bg-white rounded-2xl p-5 border border-[#E9DDE2] flex justify-between gap-4">
                  <div className="text-sm">
                    <p className="font-semibold text-[#3C1F34]">{a.label || 'Saved'} · {a.fullName}</p>
                    <p className="text-[#6E5666] text-xs mt-1">{a.line1}, {a.city}, {a.state} {a.pincode}</p>
                    <p className="text-[#6E5666] text-xs">{a.phone}</p>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await deleteUserAddress(user.uid, a.id);
                      setAddresses((prev) => prev.filter((item) => item.id !== a.id));
                      showToast('Address removed', 'info');
                    }}
                    className="p-2 text-[#8E7786] hover:text-[#9C3E3E] self-start cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Profile */}
      {tab === 'profile' && (
        <form onSubmit={handleSaveProfile} className="max-w-lg bg-white rounded-2xl p-6 border border-[#E9DDE2] space-y-4">
          <h2 className="font-display text-2xl text-[#3C1F34]">Profile Settings</h2>
          <div>
            <label className="block text-xs font-medium text-[#3C1F34] mb-1">Display Name</label>
            <input type="text" required value={displayName} onChange={(e) => setDisplayName(e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-[#E2D2D8] text-sm" />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#3C1F34] mb-1">Mobile Number</label>
            <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-[#E2D2D8] text-sm" />
          </div>
          <label className="flex items-start gap-2.5 text-xs text-[#6E5666] cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              className="mt-0.5 accent-[#3C1F34]"
            />
            <span>
              Allow GLAMORA to save my recently viewed products and style quiz result to personalize my shopping edit.
            </span>
          </label>
          <button
            type="submit"
            disabled={savingProfile}
            className="px-6 py-2.5 rounded-full bg-[#3C1F34] text-white text-xs font-medium cursor-pointer"
          >
            {savingProfile ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      )}

      {/* Recently Viewed */}
      {tab === 'recent' && (
        recentProducts.length === 0 ? (
          <p className="text-sm text-[#6E5666] py-10">Products you explore will appear here.</p>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {recentProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )
      )}
    </div>
  );
};
