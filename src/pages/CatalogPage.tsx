import React, { useMemo, useState } from 'react';
import { SlidersHorizontal, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { APPAREL_SIZES, COLOR_SWATCHES, DEPARTMENTS, OCCASIONS } from '../data/catalog';
import { calcDiscountPercent, formatINR } from '../lib/validation';
import { ProductCard } from '../components/ProductCard';

export const CatalogPage: React.FC = () => {
  const { products, filters, setFilters, resetFilters, navigate } = useStore();
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [visibleCount, setVisibleCount] = useState(9);

  const deptMeta = DEPARTMENTS.find((d) => d.id === filters.department);

  const brands = useMemo(
    () => Array.from(new Set(products.map((p) => p.brand))).sort(),
    [products],
  );
  const fabrics = useMemo(
    () => Array.from(new Set(products.map((p) => p.fabric).filter(Boolean) as string[])).sort(),
    [products],
  );

  const filtered = useMemo(() => {
    const q = filters.search.trim().toLowerCase();
    const list = products.filter((p) => {
      if (filters.department === 'new' && !p.isNew) return false;
      else if (filters.department === 'trending' && !p.isTrending) return false;
      else if (filters.department === 'budget' && p.price > 1200) return false;
      else if (
        filters.department !== 'all' &&
        filters.department !== 'new' &&
        filters.department !== 'trending' &&
        filters.department !== 'budget' &&
        p.department !== filters.department
      ) {
        return false;
      }

      if (filters.category !== 'all' && p.category !== filters.category) return false;
      if (filters.brand !== 'all' && p.brand !== filters.brand) return false;
      if (filters.fabric !== 'all' && p.fabric !== filters.fabric) return false;
      if (filters.occasion !== 'all' && p.occasion !== filters.occasion) return false;
      if (filters.size !== 'all' && !p.sizes.includes(filters.size)) return false;
      if (
        filters.color !== 'all' &&
        !p.colors.some((c) => c.name.toLowerCase().includes(filters.color.toLowerCase()))
      ) {
        return false;
      }
      if (p.price > filters.maxPrice) return false;
      if (p.rating < filters.minRating) return false;
      if (calcDiscountPercent(p.price, p.originalPrice) < filters.minDiscount) return false;

      if (q) {
        const hay = [
          p.name,
          p.brand,
          p.category,
          p.department,
          p.description,
          p.occasion || '',
          p.fabric || '',
          ...p.colors.map((c) => c.name),
          String(p.price),
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    switch (filters.sortBy) {
      case 'price_asc':
        return [...list].sort((a, b) => a.price - b.price);
      case 'price_desc':
        return [...list].sort((a, b) => b.price - a.price);
      case 'rating':
        return [...list].sort((a, b) => b.rating - a.rating);
      case 'newest':
        return [...list].sort((a, b) => Number(Boolean(b.isNew)) - Number(Boolean(a.isNew)));
      case 'popular':
      default:
        return [...list].sort((a, b) => b.reviewCount - a.reviewCount);
    }
  }, [filters, products]);

  const title =
    filters.department === 'all'
      ? filters.search
        ? `Results for "${filters.search}"`
        : 'All Fashion & Beauty'
      : filters.department === 'new'
      ? 'New Arrivals'
      : filters.department === 'trending'
      ? 'Trending This Week'
      : filters.department === 'budget'
      ? 'Budget-Friendly Finds'
      : deptMeta?.label || 'Collection';

  const activeFilterCount = [
    filters.category !== 'all',
    filters.size !== 'all',
    filters.color !== 'all',
    filters.brand !== 'all',
    filters.fabric !== 'all',
    filters.occasion !== 'all',
    filters.minDiscount > 0,
    filters.minRating > 0,
    filters.maxPrice < 12000,
    Boolean(filters.search.trim()),
  ].filter(Boolean).length;

  const filterPanel = (
    <div className="space-y-6">
      {/* Department */}
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#3C1F34] mb-2.5">
          Department
        </h3>
        <div className="flex flex-col gap-1">
          {[
            { id: 'all', label: 'All Departments' },
            ...DEPARTMENTS.map((d) => ({ id: d.id, label: d.label })),
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() =>
                setFilters((f) => ({
                  ...f,
                  department: item.id as typeof f.department,
                  category: 'all',
                }))
              }
              className={`text-left px-3 py-1.5 rounded-lg text-sm transition-colors cursor-pointer ${
                filters.department === item.id
                  ? 'bg-[#F5E6EC] text-[#3C1F34] font-medium'
                  : 'text-[#6E5666] hover:bg-[#FAF4F6] hover:text-[#3C1F34]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Category (if department selected) */}
      {deptMeta && (
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#3C1F34] mb-2.5">
            Subcategory
          </h3>
          <select
            value={filters.category}
            onChange={(e) => setFilters((f) => ({ ...f, category: e.target.value }))}
            className="w-full px-3 py-2 rounded-xl bg-white border border-[#E2D2D8] text-sm text-[#3C1F34]"
          >
            <option value="all">All {deptMeta.label}</option>
            {deptMeta.subcategories.map((sub) => (
              <option key={sub} value={sub}>{sub}</option>
            ))}
          </select>
        </div>
      )}

      {/* Color Based Shopping */}
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#3C1F34] mb-2.5">
          Color
        </h3>
        <div className="flex flex-wrap gap-2">
          {COLOR_SWATCHES.map((c) => {
            const active = filters.color === c.name;
            return (
              <button
                key={c.name}
                type="button"
                title={c.name}
                onClick={() => setFilters((f) => ({ ...f, color: active ? 'all' : c.name }))}
                className={`w-7 h-7 rounded-full border-2 transition-transform cursor-pointer ${
                  active ? 'border-[#3C1F34] scale-110' : 'border-transparent ring-1 ring-black/15'
                }`}
                style={{ backgroundColor: c.hex }}
              />
            );
          })}
        </div>
      </div>

      {/* Occasion Based Shopping */}
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#3C1F34] mb-2.5">
          Occasion
        </h3>
        <div className="flex flex-wrap gap-1.5">
          {OCCASIONS.map((occ) => (
            <button
              key={occ}
              type="button"
              onClick={() => setFilters((f) => ({ ...f, occasion: f.occasion === occ ? 'all' : occ }))}
              className={`px-3 py-1.5 rounded-full text-xs border transition-colors cursor-pointer ${
                filters.occasion === occ
                  ? 'bg-[#3C1F34] border-[#3C1F34] text-white'
                  : 'bg-white border-[#E2D2D8] text-[#5A4252] hover:border-[#3C1F34]'
              }`}
            >
              {occ}
            </button>
          ))}
        </div>
      </div>

      {/* Size */}
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#3C1F34] mb-2.5">
          Size
        </h3>
        <div className="flex flex-wrap gap-1.5">
          {APPAREL_SIZES.map((sz) => (
            <button
              key={sz}
              type="button"
              onClick={() => setFilters((f) => ({ ...f, size: f.size === sz ? 'all' : sz }))}
              className={`px-2.5 py-1 rounded-lg text-xs border transition-colors cursor-pointer ${
                filters.size === sz
                  ? 'bg-[#3C1F34] border-[#3C1F34] text-white'
                  : 'bg-white border-[#E2D2D8] text-[#5A4252] hover:border-[#3C1F34]'
              }`}
            >
              {sz}
            </button>
          ))}
        </div>
      </div>

      {/* Max Price */}
      <div>
        <div className="flex items-center justify-between text-xs mb-2">
          <span className="font-semibold uppercase tracking-wider text-[#3C1F34]">Max Price</span>
          <span className="tabular-nums text-[#6E5666]">{formatINR(filters.maxPrice)}</span>
        </div>
        <input
          type="range"
          min={500}
          max={12000}
          step={250}
          value={filters.maxPrice}
          onChange={(e) => setFilters((f) => ({ ...f, maxPrice: Number(e.target.value) }))}
          className="w-full accent-[#3C1F34]"
        />
      </div>

      {/* Brand */}
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#3C1F34] mb-2">
          Brand
        </h3>
        <select
          value={filters.brand}
          onChange={(e) => setFilters((f) => ({ ...f, brand: e.target.value }))}
          className="w-full px-3 py-2 rounded-xl bg-white border border-[#E2D2D8] text-sm text-[#3C1F34]"
        >
          <option value="all">All Brands</option>
          {brands.map((b) => (
            <option key={b} value={b}>{b}</option>
          ))}
        </select>
      </div>

      {/* Fabric */}
      {fabrics.length > 0 && (
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#3C1F34] mb-2">
            Fabric / Material
          </h3>
          <select
            value={filters.fabric}
            onChange={(e) => setFilters((f) => ({ ...f, fabric: e.target.value }))}
            className="w-full px-3 py-2 rounded-xl bg-white border border-[#E2D2D8] text-sm text-[#3C1F34]"
          >
            <option value="all">All Fabrics</option>
            {fabrics.map((fab) => (
              <option key={fab} value={fab}>{fab}</option>
            ))}
          </select>
        </div>
      )}

      {/* Discount & Rating */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-[11px] font-semibold uppercase tracking-wider text-[#3C1F34] block mb-1.5">
            Discount
          </label>
          <select
            value={filters.minDiscount}
            onChange={(e) => setFilters((f) => ({ ...f, minDiscount: Number(e.target.value) }))}
            className="w-full px-2.5 py-2 rounded-xl bg-white border border-[#E2D2D8] text-xs text-[#3C1F34]"
          >
            <option value={0}>Any</option>
            <option value={20}>20%+ off</option>
            <option value={35}>35%+ off</option>
            <option value={45}>45%+ off</option>
          </select>
        </div>
        <div>
          <label className="text-[11px] font-semibold uppercase tracking-wider text-[#3C1F34] block mb-1.5">
            Rating
          </label>
          <select
            value={filters.minRating}
            onChange={(e) => setFilters((f) => ({ ...f, minRating: Number(e.target.value) }))}
            className="w-full px-2.5 py-2 rounded-xl bg-white border border-[#E2D2D8] text-xs text-[#3C1F34]"
          >
            <option value={0}>Any</option>
            <option value={4.5}>4.5+ stars</option>
            <option value={4.8}>4.8+ stars</option>
          </select>
        </div>
      </div>

      {activeFilterCount > 0 && (
        <button
          type="button"
          onClick={resetFilters}
          className="w-full py-2.5 rounded-full border border-[#E2D2D8] text-xs font-medium text-[#3C1F34] hover:border-[#3C1F34] cursor-pointer"
        >
          Clear All Filters
        </button>
      )}
    </div>
  );

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 py-8 sm:py-12">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="text-xs text-[#6E5666] flex items-center gap-2 mb-6">
        <button type="button" onClick={() => navigate('home')} className="hover:text-[#3C1F34] cursor-pointer">
          Home
        </button>
        <span>/</span>
        <span className="text-[#3C1F34] font-medium">{title}</span>
      </nav>

      {/* Header & Sort Bar */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#E9DDE2] mb-8">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#3C1F34]">
            {title}
          </h1>
          <p className="text-sm text-[#6E5666] mt-1 tabular-nums">
            {filtered.length} curated item(s)
            {deptMeta ? ` · ${deptMeta.subtitle}` : ''}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileFilterOpen(true)}
            className="lg:hidden inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#E2D2D8] text-xs font-medium text-[#3C1F34] cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Filters {activeFilterCount > 0 ? `(${activeFilterCount})` : ''}
          </button>

          <select
            value={filters.sortBy}
            onChange={(e) =>
              setFilters((f) => ({ ...f, sortBy: e.target.value as typeof f.sortBy }))
            }
            aria-label="Sort products"
            className="px-4 py-2 rounded-full bg-white border border-[#E2D2D8] text-xs font-medium text-[#3C1F34] focus:outline-none focus:border-[#3C1F34]"
          >
            <option value="popular">Sort: Popularity</option>
            <option value="newest">Sort: Newest</option>
            <option value="rating">Sort: Highest Rated</option>
            <option value="price_asc">Sort: Price Low to High</option>
            <option value="price_desc">Sort: Price High to Low</option>
          </select>
        </div>
      </div>

      {/* Main Layout */}
      <div className="grid lg:grid-cols-12 gap-8 items-start">
        <aside className="hidden lg:block lg:col-span-3 sticky top-28 bg-[#FAF4F6]/65 rounded-2xl p-5 border border-[#E9DDE2]/80">
          {filterPanel}
        </aside>

        <div className="lg:col-span-9">
          {filtered.length === 0 ? (
            <div className="py-20 text-center space-y-4 bg-[#FAF4F6]/50 rounded-3xl border border-[#E9DDE2]">
              <h2 className="font-display text-2xl text-[#3C1F34]">No pieces match these filters</h2>
              <p className="text-sm text-[#6E5666]">
                Adjust your price range, color, or occasion filters to discover more options.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="px-6 py-2.5 rounded-full bg-[#3C1F34] text-white text-xs font-medium cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {filtered.slice(0, visibleCount).map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
              {filtered.length > visibleCount && (
                <div className="mt-10 text-center">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((n) => n + 9)}
                    className="px-8 py-3 rounded-full border border-[#3C1F34] text-[#3C1F34] hover:bg-[#3C1F34] hover:text-white text-xs font-medium transition-colors cursor-pointer"
                  >
                    Load More ({filtered.length - visibleCount} remaining)
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile Filters Drawer */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-[#2D1827]/40"
            onClick={() => setMobileFilterOpen(false)}
          />
          <aside className="absolute right-0 top-0 bottom-0 w-80 max-w-[90vw] bg-[#FFFCFA] shadow-2xl flex flex-col">
            <div className="px-5 py-4 border-b border-[#E9DDE2] flex items-center justify-between">
              <h2 className="font-display text-2xl text-[#3C1F34]">Filters</h2>
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                className="p-2 rounded-full hover:bg-[#F5E6EC] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5">{filterPanel}</div>
            <div className="p-4 border-t border-[#E9DDE2]">
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                className="w-full py-3 rounded-full bg-[#3C1F34] text-white text-xs font-medium cursor-pointer"
              >
                Show {filtered.length} Results
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
};
