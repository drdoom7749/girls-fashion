import React, { useState } from 'react';
import { Heart, Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const Header: React.FC = () => {
  const {
    route,
    filters,
    navigate,
    openDepartment,
    cartCount,
    setCartOpen,
    wishlist,
    setSearchOpen,
    user,
    isAdmin,
    openAuthModal,
    banners,
    promoDismissed,
    setPromoDismissed,
  } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const topBanner = banners.find((b) => b.active);

  const primaryLinks: { label: string; action: () => void; active: boolean }[] = [
    { label: 'Clothing', action: () => openDepartment('clothing'), active: route === 'catalog' && filters.department === 'clothing' },
    { label: 'Makeup', action: () => openDepartment('makeup'), active: route === 'catalog' && filters.department === 'makeup' },
    { label: 'Skincare', action: () => openDepartment('skincare'), active: route === 'catalog' && filters.department === 'skincare' },
    { label: 'Accessories', action: () => openDepartment('accessories'), active: route === 'catalog' && filters.department === 'accessories' },
    { label: 'Compare', action: () => navigate('compare'), active: route === 'compare' },
    { label: 'Offers', action: () => navigate('offers'), active: route === 'offers' },
  ];

  const allDrawerLinks: { label: string; action: () => void }[] = [
    { label: 'Home', action: () => navigate('home') },
    { label: 'Western Wear', action: () => openDepartment('clothing') },
    { label: 'Ethnic Wear', action: () => openDepartment('ethnic') },
    { label: 'Makeup', action: () => openDepartment('makeup') },
    { label: 'Skincare', action: () => openDepartment('skincare') },
    { label: 'Haircare', action: () => openDepartment('haircare') },
    { label: 'Accessories', action: () => openDepartment('accessories') },
    { label: 'Footwear', action: () => openDepartment('footwear') },
    { label: 'Gift Sets', action: () => openDepartment('gifts') },
    { label: 'New Arrivals', action: () => openDepartment('new') },
    { label: 'Curated Looks', action: () => navigate('looks') },
    { label: 'Style Quiz', action: () => navigate('quiz') },
    { label: 'Price Compare', action: () => navigate('compare') },
    { label: 'Offers & Combos', action: () => navigate('offers') },
  ];

  const handleMobileLink = (fn: () => void) => {
    fn();
    setMobileMenuOpen(false);
  };

  return (
    <>
      <header className="sticky top-0 z-40 w-full">
        {/* Slim dismissible announcement bar (<= 34px) */}
        {!promoDismissed && topBanner && (
          <div className="bg-[#3C1F34] text-[#FBF4F6] text-[12px] h-8 px-4 flex items-center justify-center relative">
            <button
              type="button"
              onClick={() => navigate('offers')}
              className="truncate max-w-[85%] hover:underline cursor-pointer"
            >
              {topBanner.title}
              {topBanner.code ? ` · Code ${topBanner.code}` : ''}
            </button>
            <button
              type="button"
              onClick={() => setPromoDismissed(true)}
              aria-label="Dismiss announcement"
              className="absolute right-3 p-1 text-[#E6CFD9] hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Single-row 3-zone top navigation */}
        <div className="bg-[#FFFCFA]/95 backdrop-blur-md border-b border-[#E9DDE2]">
          <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 h-14 sm:h-16 flex items-center justify-between gap-4 sm:gap-8">
            {/* Zone 1: Single-line brand wordmark */}
            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open menu"
                className="lg:hidden p-2 -ml-2 text-[#3C1F34] hover:bg-[#F5E6EC] rounded-full cursor-pointer"
              >
                <Menu className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => navigate('home')}
                className="font-display text-2xl sm:text-[28px] font-semibold tracking-[0.14em] text-[#3C1F34] whitespace-nowrap shrink-0 cursor-pointer"
              >
                GLAMORA
              </button>
            </div>

            {/* Zone 2: 5 concise single-line navigation links */}
            <nav aria-label="Primary" className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#5A4252]">
              {primaryLinks.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={item.action}
                  aria-current={item.active ? 'page' : undefined}
                  className={`relative py-1 whitespace-nowrap shrink-0 hover:text-[#3C1F34] transition-colors cursor-pointer after:content-[''] after:absolute after:left-0 after:right-0 after:bottom-0 after:h-[1px] after:bg-[#B77D72] after:transition-transform after:origin-left ${
                    item.active ? 'text-[#3C1F34] after:scale-x-100' : 'after:scale-x-0 hover:after:scale-x-100'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </nav>

            {/* Zone 3: Functional shopper controls */}
            <div className="flex items-center gap-1 sm:gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                aria-label="Search products"
                className="w-10 h-10 rounded-full flex items-center justify-center text-[#3C1F34] hover:bg-[#F5E6EC] transition-colors cursor-pointer"
              >
                <Search className="w-[18px] h-[18px]" strokeWidth={1.7} />
              </button>

              <button
                type="button"
                onClick={() => navigate('account', { accountTab: 'wishlist' })}
                aria-label="Wishlist"
                className="relative w-10 h-10 rounded-full flex items-center justify-center text-[#3C1F34] hover:bg-[#F5E6EC] transition-colors cursor-pointer"
              >
                <Heart className="w-[18px] h-[18px]" strokeWidth={1.7} />
                {wishlist.length > 0 && (
                  <span className="absolute top-1.5 right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-[#B77D72] text-white text-[10px] font-semibold flex items-center justify-center tabular-nums">
                    {wishlist.length}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setCartOpen(true)}
                aria-label="Shopping bag"
                className="relative w-10 h-10 rounded-full flex items-center justify-center text-[#3C1F34] hover:bg-[#F5E6EC] transition-colors cursor-pointer"
              >
                <ShoppingBag className="w-[18px] h-[18px]" strokeWidth={1.7} />
                {cartCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-[#3C1F34] text-white text-[10px] font-semibold flex items-center justify-center tabular-nums">
                    {cartCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => (user ? navigate(isAdmin ? 'admin' : 'account') : openAuthModal('signin'))}
                aria-label={user ? 'Account' : 'Sign in'}
                className="sm:hidden w-10 h-10 rounded-full flex items-center justify-center text-[#3C1F34] hover:bg-[#F5E6EC] transition-colors cursor-pointer"
              >
                <User className="w-[18px] h-[18px]" strokeWidth={1.7} />
              </button>

              <button
                type="button"
                onClick={() => (user ? navigate(isAdmin ? 'admin' : 'account') : openAuthModal('signin'))}
                aria-label={user ? 'Account' : 'Sign in'}
                className="ml-1 hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#3C1F34] hover:bg-[#532C48] text-white text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer"
              >
                <User className="w-3.5 h-3.5" />
                {isAdmin ? 'Admin' : user ? 'Account' : 'Sign in'}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile & All-Departments Slide-Over Menu */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-[#2D1827]/40 backdrop-blur-[2px]"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="absolute left-0 top-0 bottom-0 w-80 max-w-[85vw] bg-[#FFFCFA] shadow-2xl flex flex-col">
            <div className="px-6 py-5 border-b border-[#E9DDE2] flex items-center justify-between">
              <span className="font-display text-2xl font-semibold tracking-[0.14em] text-[#3C1F34]">
                GLAMORA
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close menu"
                className="p-2 text-[#3C1F34] hover:bg-[#F5E6EC] rounded-full cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-4 py-4">
              <nav className="flex flex-col">
                {allDrawerLinks.map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => handleMobileLink(item.action)}
                    className="text-left px-3 py-3 text-sm font-medium text-[#3C1F34] hover:bg-[#FAF4F6] rounded-xl transition-colors cursor-pointer"
                  >
                    {item.label}
                  </button>
                ))}
                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => handleMobileLink(() => navigate('admin'))}
                    className="text-left px-3 py-3 text-sm font-semibold text-[#9C5C54] hover:bg-[#FAF4F6] rounded-xl transition-colors cursor-pointer"
                  >
                    Admin Dashboard
                  </button>
                )}
              </nav>
            </div>
            <div className="p-5 border-t border-[#E9DDE2]">
              <button
                type="button"
                onClick={() => handleMobileLink(() => (user ? navigate('account') : openAuthModal('signin')))}
                className="w-full py-3 rounded-full bg-[#3C1F34] text-white text-sm font-medium cursor-pointer"
              >
                {user ? 'My Account & Orders' : 'Sign in / Create Account'}
              </button>
            </div>
          </aside>
        </div>
      )}
    </>
  );
};
