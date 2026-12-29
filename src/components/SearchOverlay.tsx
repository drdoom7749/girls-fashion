import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { POPULAR_SEARCHES } from '../data/catalog';
import { formatINR } from '../lib/validation';
import { SafeImage } from './SafeImage';

export const SearchOverlay: React.FC = () => {
  const {
    searchOpen,
    setSearchOpen,
    products,
    navigate,
    recentSearches,
    addRecentSearch,
  } = useStore();
  const [queryText, setQueryText] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (searchOpen) {
      window.setTimeout(() => inputRef.current?.focus(), 60);
    }
  }, [searchOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSearchOpen(false);
    };
    if (searchOpen) window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [searchOpen, setSearchOpen]);

  const matches = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    if (!q) return products.slice(0, 6);
    return products
      .filter((p) => {
        const hay = [
          p.name,
          p.brand,
          p.category,
          p.department,
          p.occasion || '',
          p.fabric || '',
          ...p.colors.map((c) => c.name),
          String(p.price),
        ]
          .join(' ')
          .toLowerCase();
        return hay.includes(q);
      })
      .slice(0, 8);
  }, [products, queryText]);

  if (!searchOpen) return null;

  const submitSearch = (term: string) => {
    const clean = term.trim();
    if (!clean) return;
    addRecentSearch(clean);
    setSearchOpen(false);
    navigate('catalog', { filters: { department: 'all', search: clean } });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-12 sm:pt-20 px-4">
      <div
        className="absolute inset-0 bg-[#2D1827]/45 backdrop-blur-sm"
        onClick={() => setSearchOpen(false)}
      />
      <div className="relative w-full max-w-2xl bg-[#FFFCFA] rounded-3xl shadow-2xl border border-[#E9DDE2] overflow-hidden max-h-[80vh] flex flex-col">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submitSearch(queryText);
          }}
          className="flex items-center gap-3 px-5 py-4 border-b border-[#E9DDE2]"
        >
          <Search className="w-5 h-5 text-[#6E5666] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={queryText}
            onChange={(e) => setQueryText(e.target.value)}
            placeholder="Search dresses, brands, lipstick shades, or colors..."
            className="flex-1 bg-transparent text-sm sm:text-base text-[#2D1827] placeholder:text-[#9A8392] focus:outline-none"
          />
          {queryText && (
            <button
              type="button"
              onClick={() => setQueryText('')}
              className="text-xs text-[#6E5666] hover:text-[#3C1F34] cursor-pointer"
            >
              Clear
            </button>
          )}
          <button
            type="button"
            onClick={() => setSearchOpen(false)}
            aria-label="Close search"
            className="p-1.5 rounded-full hover:bg-[#F5E6EC] text-[#3C1F34] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </form>

        <div className="overflow-y-auto p-5 space-y-6">
          {/* Popular & Recent Searches */}
          <div className="grid sm:grid-cols-2 gap-5">
            <div>
              <p className="text-xs font-semibold tracking-wider uppercase text-[#6E5666] mb-2.5">
                Popular Searches
              </p>
              <div className="flex flex-wrap gap-2">
                {POPULAR_SEARCHES.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => submitSearch(term)}
                    className="px-3 py-1.5 rounded-full bg-[#FAF4F6] hover:bg-[#F5E6EC] text-xs font-medium text-[#3C1F34] transition-colors cursor-pointer"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="text-xs font-semibold tracking-wider uppercase text-[#6E5666] mb-2.5">
                Recent
              </p>
              <div className="flex flex-wrap gap-2">
                {recentSearches.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => submitSearch(term)}
                    className="px-3 py-1.5 rounded-full border border-[#E9DDE2] hover:border-[#3C1F34] text-xs text-[#5A4252] transition-colors cursor-pointer"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Live Results */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-semibold tracking-wider uppercase text-[#6E5666]">
                {queryText.trim() ? `Matches (${matches.length})` : 'Curated Highlights'}
              </p>
              {queryText.trim() && (
                <button
                  type="button"
                  onClick={() => submitSearch(queryText)}
                  className="text-xs font-medium text-[#3C1F34] inline-flex items-center gap-1 hover:underline cursor-pointer"
                >
                  View all results <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {matches.length === 0 ? (
              <p className="text-sm text-[#6E5666] py-6 text-center">
                No pieces matched &ldquo;{queryText}&rdquo;. Try searching for dresses, serum, blush, or heels.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {matches.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      addRecentSearch(queryText || item.name);
                      setSearchOpen(false);
                      navigate('product', { productId: item.id });
                    }}
                    className="flex items-center gap-3 p-2 rounded-2xl hover:bg-[#FAF4F6] text-left transition-colors cursor-pointer"
                  >
                    <SafeImage
                      src={item.imageUrl}
                      alt={item.name}
                      className="w-16 h-14 rounded-xl object-cover object-top shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] uppercase tracking-wider text-[#6E5666] truncate">
                        {item.brand}
                      </p>
                      <p className="text-sm font-medium text-[#2D1827] truncate">
                        {item.name}
                      </p>
                      <p className="text-xs font-semibold text-[#3C1F34] tabular-nums">
                        {formatINR(item.price)}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
