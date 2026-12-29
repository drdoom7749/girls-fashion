import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  ExternalLink,
  Globe,
  RefreshCw,
  Scale,
  Search,
  ShoppingBag,
  Sparkles,
  Tag,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { fetchLiveComparison } from '../lib/compareService';
import { formatINR } from '../lib/validation';
import type { CompareOffer, CompareResponse } from '../types/store';
import { SafeImage } from '../components/SafeImage';

const COMPARE_CATEGORIES = [
  'All',
  'Makeup',
  'Skincare',
  'Haircare',
  'Western Wear',
  'Ethnic Wear',
  'Footwear',
  'Accessories',
] as const;

const POPULAR_SEARCHES = [
  { label: 'Maybelline Sky High Mascara', category: 'Makeup' },
  { label: 'Minimalist Niacinamide 10% Serum', category: 'Skincare' },
  { label: 'MAC Ruby Woo Lipstick', category: 'Makeup' },
  { label: 'Libas Organza Kurta Set', category: 'Ethnic Wear' },
  { label: 'H&M Satin Slip Dress', category: 'Western Wear' },
  { label: 'Aldo Nude Block Heels', category: 'Footwear' },
];

type SortOption = 'lowest' | 'highest' | 'store';

function isSafeHttpUrl(url: string | null | undefined): url is string {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function formatOfferPrice(offer: CompareOffer): string {
  if (offer.priceDisplay) return offer.priceDisplay;
  if (offer.priceNumeric !== null && offer.currency === 'INR') {
    return formatINR(offer.priceNumeric);
  }
  return 'Check store';
}

function formatMrp(value: number | null, currency: string): string | null {
  if (value === null) return null;
  if (currency === 'INR') return formatINR(value);
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      maximumFractionDigits: 2,
    }).format(value);
  } catch {
    return `${currency} ${value}`;
  }
}

export const ComparePage: React.FC = () => {
  const { compareQuery, openCompare, products, navigate } = useStore();

  const [inputValue, setInputValue] = useState(compareQuery || '');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [sortBy, setSortBy] = useState<SortOption>('lowest');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<CompareResponse | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const lastAutoQueryRef = useRef<string>('');

  const runSearch = useCallback(async (queryText: string, category: string, syncUrl = true) => {
    const trimmed = queryText.trim();
    if (trimmed.length < 2) {
      setError('Please enter at least 2 characters to compare live prices.');
      return;
    }

    if (abortRef.current) {
      abortRef.current.abort();
    }
    const controller = new AbortController();
    abortRef.current = controller;

    if (syncUrl) {
      openCompare(trimmed);
    }

    setLoading(true);
    setError(null);

    try {
      const data = await fetchLiveComparison(trimmed, category, controller.signal);
      setResult(data);
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return;
      }
      setError(err instanceof Error ? err.message : 'Unable to fetch live prices right now.');
    } finally {
      if (abortRef.current === controller) {
        setLoading(false);
      }
    }
  }, [openCompare]);

  // Auto-run search when landing with ?q=... or coming from a Product Detail Page
  useEffect(() => {
    const trimmed = compareQuery.trim();
    setInputValue(trimmed);
    if (trimmed.length >= 2 && trimmed !== lastAutoQueryRef.current) {
      lastAutoQueryRef.current = trimmed;
      void runSearch(trimmed, selectedCategory, false);
    }
  }, [compareQuery, runSearch, selectedCategory]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (abortRef.current) abortRef.current.abort();
    };
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    lastAutoQueryRef.current = inputValue.trim();
    void runSearch(inputValue, selectedCategory, true);
  };

  const handleQuickPick = (label: string, category: string) => {
    setInputValue(label);
    setSelectedCategory(category);
    lastAutoQueryRef.current = label;
    void runSearch(label, category, true);
  };

  const handleCategoryChange = (cat: string) => {
    setSelectedCategory(cat);
    const activeQuery = inputValue.trim() || result?.query || '';
    if (activeQuery.length >= 2 && result) {
      void runSearch(activeQuery, cat, false);
    }
  };

  // Match GLAMORA catalog item if the search resembles one of our products
  const matchingCatalogProduct = useMemo(() => {
    const q = (result?.query || compareQuery || '').trim().toLowerCase();
    if (q.length < 3) return null;
    const tokens = q.split(/\s+/).filter((t) => t.length >= 3);
    if (tokens.length === 0) return null;

    let best: { product: (typeof products)[number]; score: number } | null = null;
    for (const p of products) {
      const hay = `${p.brand} ${p.name} ${p.category}`.toLowerCase();
      if (hay.includes(q)) {
        return p;
      }
      const hits = tokens.filter((t) => hay.includes(t)).length;
      const ratio = hits / tokens.length;
      if (hits >= 2 && ratio >= 0.5 && (!best || ratio > best.score)) {
        best = { product: p, score: ratio };
      }
    }
    return best?.product || null;
  }, [compareQuery, products, result?.query]);

  const sortedOffers = useMemo(() => {
    const offers = result?.offers ? [...result.offers] : [];
    if (sortBy === 'store') {
      offers.sort((a, b) => a.store.localeCompare(b.store));
    } else if (sortBy === 'highest') {
      offers.sort((a, b) => {
        if (a.priceNumeric !== null && b.priceNumeric !== null) return b.priceNumeric - a.priceNumeric;
        if (a.priceNumeric !== null) return -1;
        if (b.priceNumeric !== null) return 1;
        return a.store.localeCompare(b.store);
      });
    } else {
      offers.sort((a, b) => {
        if (a.priceNumeric !== null && b.priceNumeric !== null) return a.priceNumeric - b.priceNumeric;
        if (a.priceNumeric !== null) return -1;
        if (b.priceNumeric !== null) return 1;
        return a.store.localeCompare(b.store);
      });
    }
    return offers;
  }, [result?.offers, sortBy]);

  const bestInrPrice = result?.bestPriceNumeric ?? null;
  const highestInrPrice = result?.highestPriceNumeric ?? null;
  const savings =
    bestInrPrice !== null && highestInrPrice !== null && highestInrPrice > bestInrPrice
      ? highestInrPrice - bestInrPrice
      : null;

  const formattedTime = useMemo(() => {
    if (!result?.searchedAt) return null;
    try {
      return new Date(result.searchedAt).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return null;
    }
  }, [result?.searchedAt]);

  return (
    <div className="bg-[#FFFCFA] min-h-[75vh]">
      {/* Editorial Hero Header */}
      <section className="bg-gradient-to-b from-[#FAF1F4] via-[#F7F1F8] to-[#FFFCFA] border-b border-[#EFE3E8]">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-10 py-12 sm:py-16">
          <div className="max-w-2xl mx-auto text-center space-y-4">
            <p className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9C5C54]">
              <Scale className="w-3.5 h-3.5" /> Real-Time Price Finder
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#3C1F34] tracking-tight leading-[1.1]">
              Compare Live Prices Across Stores
            </h1>
            <p className="text-sm sm:text-base text-[#6E5666] leading-relaxed">
              Search any fashion or beauty product to check real-time listings and prices across
              Myntra, Nykaa, Ajio, Amazon, Flipkart, Tira, H&amp;M, Zara, and more.
            </p>
          </div>

          {/* Search Form */}
          <form onSubmit={handleSubmit} className="max-w-2xl mx-auto mt-8">
            <div className="flex flex-col sm:flex-row gap-2.5 p-2 rounded-3xl sm:rounded-full bg-white border border-[#E2D2D8] shadow-[0_8px_30px_rgba(60,31,52,0.06)]">
              <div className="flex-1 flex items-center gap-3 px-4 py-2">
                <Search className="w-4 h-4 text-[#9A8392] shrink-0" />
                <input
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder="Search a product (e.g. Minimalist Niacinamide Serum, MAC Ruby Woo)..."
                  aria-label="Product name to compare across stores"
                  maxLength={160}
                  className="w-full bg-transparent text-sm text-[#3C1F34] placeholder:text-[#9A8392] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="px-7 py-3 rounded-full bg-[#3C1F34] hover:bg-[#532C48] disabled:opacity-60 text-white text-sm font-medium whitespace-nowrap transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                {loading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" /> Comparing...
                  </>
                ) : (
                  'Compare Prices'
                )}
              </button>
            </div>
          </form>

          {/* Category Filter Chips */}
          <div className="flex flex-wrap items-center justify-center gap-2 mt-5">
            {COMPARE_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => handleCategoryChange(cat)}
                className={`px-4 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-[#3C1F34] text-white'
                    : 'bg-white/90 text-[#5A4252] border border-[#E5D6DC] hover:border-[#3C1F34]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Popular Suggestions */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-2 gap-y-2">
            <span className="text-[11px] font-medium uppercase tracking-wider text-[#8C7484] mr-1">
              Popular:
            </span>
            {POPULAR_SEARCHES.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => handleQuickPick(item.label, item.category)}
                className="text-xs text-[#5A4252] hover:text-[#3C1F34] underline decoration-[#D8C4CC] underline-offset-4 hover:decoration-[#3C1F34] transition-colors cursor-pointer px-1"
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <div className="max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-10 py-10 sm:py-12 space-y-8">
        {/* Error Banner */}
        {error && (
          <div className="rounded-2xl border border-[#E7BFC6] bg-[#FFF5F6] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-[#9C3B4E] shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-[#6F2232]">Live search unavailable</p>
                <p className="text-xs text-[#7D4450] mt-0.5">{error}</p>
              </div>
            </div>
            {(inputValue.trim().length >= 2 || result?.query) && (
              <button
                type="button"
                onClick={() => void runSearch(inputValue.trim() || result!.query, selectedCategory, false)}
                className="px-4 py-2 rounded-full bg-white border border-[#D9A7B2] text-xs font-medium text-[#6F2232] hover:bg-[#FCEEEF] whitespace-nowrap cursor-pointer"
              >
                Try Again
              </button>
            )}
          </div>
        )}

        {/* Loading Skeleton */}
        {loading && (
          <div className="space-y-6">
            <div className="flex items-center gap-2.5 text-sm text-[#6E5666]">
              <Sparkles className="w-4 h-4 text-[#B77D72] animate-pulse" />
              Searching live shopping websites for &ldquo;{inputValue.trim()}&rdquo;...
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="h-24 rounded-2xl bg-[#F7EFF2] animate-pulse border border-[#EDE0E6]"
                />
              ))}
            </div>
            <div className="space-y-3">
              {[0, 1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-24 rounded-2xl bg-[#FBF5F7] animate-pulse border border-[#EDE0E6]"
                />
              ))}
            </div>
          </div>
        )}

        {/* Empty Initial State */}
        {!loading && !result && !error && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 py-4">
            {[
              {
                icon: Globe,
                title: 'Real Store Listings',
                desc: 'Pulls live fashion and beauty listings directly from web search across trusted marketplaces and brand sites.',
              },
              {
                icon: Tag,
                title: 'Spot the Best Deal',
                desc: 'Automatically highlights the lowest price found and calculates potential savings across stores.',
              },
              {
                icon: ShoppingBag,
                title: 'Compare with GLAMORA',
                desc: 'Check matching GLAMORA catalog prices side-by-side before visiting external stores.',
              },
            ].map((card) => (
              <div
                key={card.title}
                className="rounded-2xl bg-white border border-[#EDE0E6] p-6 space-y-2.5 shadow-[0_4px_18px_rgba(60,31,52,0.03)]"
              >
                <div className="w-10 h-10 rounded-full bg-[#FAF0F3] flex items-center justify-center text-[#9C5C54]">
                  <card.icon className="w-5 h-5" strokeWidth={1.7} />
                </div>
                <h2 className="text-sm font-semibold text-[#3C1F34]">{card.title}</h2>
                <p className="text-xs text-[#6E5666] leading-relaxed">{card.desc}</p>
              </div>
            ))}
          </div>
        )}

        {/* Live Comparison Results */}
        {!loading && result && (
          <div className="space-y-8">
            {/* Matching GLAMORA Catalog Item */}
            {matchingCatalogProduct && (
              <div className="rounded-3xl bg-gradient-to-r from-[#FAF0F3] to-[#F5F0FA] border border-[#E6D6DE] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center gap-5">
                <div className="w-20 h-24 rounded-2xl overflow-hidden bg-white shrink-0 border border-[#EAE0E5]">
                  <SafeImage
                    src={matchingCatalogProduct.imageUrl}
                    alt={matchingCatalogProduct.name}
                    className={`w-full h-full object-cover ${matchingCatalogProduct.imageFocus || 'object-top'}`}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#9C5C54]">
                    Available on GLAMORA
                  </p>
                  <h2 className="text-base sm:text-lg font-semibold text-[#3C1F34] truncate mt-0.5">
                    {matchingCatalogProduct.brand} — {matchingCatalogProduct.name}
                  </h2>
                  <div className="flex flex-wrap items-baseline gap-2.5 mt-1">
                    <span className="text-lg font-bold text-[#3C1F34] tabular-nums">
                      {formatINR(matchingCatalogProduct.price)}
                    </span>
                    {matchingCatalogProduct.originalPrice > matchingCatalogProduct.price && (
                      <span className="text-xs text-[#8E7786] line-through tabular-nums">
                        {formatINR(matchingCatalogProduct.originalPrice)}
                      </span>
                    )}
                    <span className="text-xs text-[#6E5666]">
                      · In stock · Free shipping over ₹1,499
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('product', { productId: matchingCatalogProduct.id })}
                  className="px-5 py-2.5 rounded-full bg-[#3C1F34] hover:bg-[#532C48] text-white text-xs font-medium whitespace-nowrap transition-colors cursor-pointer self-start sm:self-center"
                >
                  View on GLAMORA
                </button>
              </div>
            )}

            {/* Summary Metrics */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="rounded-2xl bg-white border border-[#E9DDE2] p-5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8C7484]">
                  Best Price Found
                </p>
                <p className="font-display text-3xl font-semibold text-[#3C1F34] mt-1 tabular-nums">
                  {bestInrPrice !== null ? formatINR(bestInrPrice) : 'Check listings'}
                </p>
                {formattedTime && (
                  <p className="text-[11px] text-[#8C7484] mt-1">Updated at {formattedTime}</p>
                )}
              </div>

              <div className="rounded-2xl bg-white border border-[#E9DDE2] p-5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8C7484]">
                  Offers Compared
                </p>
                <p className="font-display text-3xl font-semibold text-[#3C1F34] mt-1 tabular-nums">
                  {result.offers.length}
                </p>
                <p className="text-[11px] text-[#8C7484] mt-1">
                  {result.sources.length} web source{result.sources.length === 1 ? '' : 's'} cited
                </p>
              </div>

              <div className="rounded-2xl bg-white border border-[#E9DDE2] p-5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8C7484]">
                  Price Difference
                </p>
                <p className="font-display text-3xl font-semibold text-[#9C5C54] mt-1 tabular-nums">
                  {savings !== null ? formatINR(savings) : '—'}
                </p>
                <p className="text-[11px] text-[#8C7484] mt-1">
                  {savings !== null ? 'Lowest vs highest listing' : 'Across matched INR prices'}
                </p>
              </div>
            </div>

            {/* Summary Prose & Sort Controls */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#EDE0E6] pb-4">
              <div className="space-y-1 max-w-2xl">
                <h2 className="font-display text-2xl font-semibold text-[#3C1F34]">
                  Results for &ldquo;{result.query}&rdquo;
                </h2>
                <p className="text-sm text-[#6E5666] leading-relaxed">{result.summary}</p>
              </div>

              {result.offers.length > 1 && (
                <div className="flex items-center gap-2 shrink-0">
                  <label htmlFor="compare-sort" className="text-xs text-[#6E5666]">
                    Sort by
                  </label>
                  <select
                    id="compare-sort"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortOption)}
                    className="px-3.5 py-2 rounded-full bg-white border border-[#E2D2D8] text-xs font-medium text-[#3C1F34] focus:outline-none focus:border-[#3C1F34]"
                  >
                    <option value="lowest">Lowest Price</option>
                    <option value="highest">Highest Price</option>
                    <option value="store">Store Name (A–Z)</option>
                  </select>
                </div>
              )}
            </div>

            {/* Offer Rows */}
            {sortedOffers.length === 0 ? (
              <div className="rounded-2xl border border-[#EDE0E6] bg-white p-8 text-center space-y-2">
                <p className="text-base font-medium text-[#3C1F34]">
                  No direct store listings matched this search.
                </p>
                <p className="text-xs text-[#6E5666]">
                  Try including the brand name and exact product model, such as &ldquo;Maybelline Sky High Mascara&rdquo;.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {sortedOffers.map((offer, idx) => {
                  const isLowest =
                    bestInrPrice !== null &&
                    offer.currency === 'INR' &&
                    offer.priceNumeric !== null &&
                    offer.priceNumeric === bestInrPrice;
                  const formattedOriginal = formatMrp(offer.originalPriceNumeric, offer.currency);
                  const safeUrl = isSafeHttpUrl(offer.url) ? offer.url : null;

                  return (
                    <article
                      key={`${offer.store}-${offer.title}-${idx}`}
                      className={`rounded-2xl border p-5 sm:p-6 bg-white transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                        isLowest
                          ? 'border-[#B77D72] shadow-[0_6px_24px_rgba(183,125,114,0.14)]'
                          : 'border-[#E9DDE2] hover:border-[#D4BCC6]'
                      }`}
                    >
                      <div className="min-w-0 flex-1 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-semibold text-[#3C1F34]">{offer.store}</span>
                          {offer.domain && (
                            <span className="text-xs text-[#8C7484]">· {offer.domain}</span>
                          )}
                          {isLowest && (
                            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#9C5C54] bg-[#FAF0EE] px-2.5 py-0.5 rounded-full">
                              Best Price
                            </span>
                          )}
                        </div>
                        <h3 className="text-sm sm:text-[15px] font-medium text-[#2D1827] leading-snug">
                          {offer.title}
                        </h3>
                        <p className="text-xs text-[#6E5666]">
                          {offer.availability}
                          {offer.discountText ? ` · ${offer.discountText}` : ''}
                        </p>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-5 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#F1E6EB]">
                        <div className="sm:text-right">
                          <p className="text-xl font-bold text-[#3C1F34] tabular-nums">
                            {formatOfferPrice(offer)}
                          </p>
                          {formattedOriginal && (
                            <p className="text-xs text-[#8C7484] line-through tabular-nums">
                              {formattedOriginal}
                            </p>
                          )}
                        </div>
                        {safeUrl ? (
                          <a
                            href={safeUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#3C1F34] hover:bg-[#532C48] text-white text-xs font-medium whitespace-nowrap transition-colors"
                          >
                            Visit Store <ArrowUpRight className="w-3.5 h-3.5" />
                          </a>
                        ) : (
                          <span className="text-xs text-[#8C7484] px-3 py-2 rounded-full bg-[#F8F2F5]">
                            No direct link
                          </span>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            {/* Grounded Web Sources */}
            {result.sources.length > 0 && (
              <section className="pt-4 border-t border-[#EDE0E6] space-y-3">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#3C1F34] inline-flex items-center gap-2">
                  <Globe className="w-3.5 h-3.5 text-[#B77D72]" /> Web Sources Checked
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {result.sources.map((src) => {
                    const safeUrl = isSafeHttpUrl(src.url) ? src.url : null;
                    if (!safeUrl) return null;
                    return (
                      <a
                        key={safeUrl}
                        href={safeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group rounded-xl border border-[#ECE0E6] bg-white hover:border-[#B77D72] px-3.5 py-2.5 flex items-center justify-between gap-2 transition-colors"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-medium text-[#3C1F34] truncate group-hover:underline">
                            {src.title}
                          </p>
                          <p className="text-[11px] text-[#8C7484] truncate">{src.domain}</p>
                        </div>
                        <ExternalLink className="w-3.5 h-3.5 text-[#9A8392] shrink-0 group-hover:text-[#3C1F34]" />
                      </a>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Transparency Disclaimer */}
            <p className="text-xs text-[#8C7484] text-center pt-2">
              Live prices are fetched via real-time web search and may vary by size, shade,
              delivery PIN code, or active store coupons. Confirm the final price on the store page
              before purchasing.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
