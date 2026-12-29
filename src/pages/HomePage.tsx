import React, { useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ASSETS, DEPARTMENTS } from '../data/catalog';
import { ProductCard } from '../components/ProductCard';
import { SafeImage } from '../components/SafeImage';

type CollectionTab = 'trending' | 'bestsellers' | 'new' | 'party' | 'budget' | 'everyday';

const COLLECTION_TABS: { id: CollectionTab; label: string }[] = [
  { id: 'trending', label: 'Trending' },
  { id: 'bestsellers', label: 'Best Sellers' },
  { id: 'new', label: 'New Arrivals' },
  { id: 'party', label: 'Party Wear' },
  { id: 'budget', label: 'Under ₹1,200' },
  { id: 'everyday', label: 'Everyday' },
];

export const HomePage: React.FC = () => {
  const { products, openDepartment, navigate, recentlyViewedIds, profile } = useStore();
  const [activeTab, setActiveTab] = useState<CollectionTab>('trending');

  const curatedProducts = useMemo(() => {
    const pool = (() => {
      switch (activeTab) {
        case 'bestsellers':
          return products.filter((p) => p.isBestSeller);
        case 'new':
          return products.filter((p) => p.isNew);
        case 'party':
          return products.filter((p) => p.occasion === 'Party' || p.occasion === 'Wedding');
        case 'budget':
          return products.filter((p) => p.price <= 1200);
        case 'everyday':
          return products.filter((p) => p.occasion === 'Everyday' || p.occasion === 'College');
        case 'trending':
        default:
          return products.filter((p) => p.isTrending);
      }
    })();

    const seenImages = new Set<string>();
    const unique: typeof pool = [];
    for (const item of pool) {
      if (!seenImages.has(item.imageUrl)) {
        seenImages.add(item.imageUrl);
        unique.push(item);
      }
      if (unique.length >= 6) break;
    }
    // If fewer than 6 unique images matched the tab pool, top up with unused images from the catalog
    if (unique.length < 6) {
      for (const item of products) {
        if (!seenImages.has(item.imageUrl)) {
          seenImages.add(item.imageUrl);
          unique.push(item);
        }
        if (unique.length >= 6) break;
      }
    }
    return unique;
  }, [activeTab, products]);

  const featuredDepts = DEPARTMENTS.slice(0, 6);

  const recentProducts = useMemo(() => {
    if (recentlyViewedIds.length === 0) return [];
    return recentlyViewedIds
      .map((id) => products.find((p) => p.id === id))
      .filter((p): p is NonNullable<typeof p> => Boolean(p))
      .slice(0, 3);
  }, [products, recentlyViewedIds]);

  return (
    <div className="bg-[#FFFCFA]">
      {/* 1. Full-Width Editorial Hero Campaign */}
      <section className="relative w-full min-h-[540px] lg:min-h-[640px] flex items-end lg:items-center overflow-hidden bg-[#F4E9ED]">
        <SafeImage
          src={ASSETS.hero}
          alt="GLAMORA fashion campaign featuring blush pink and deep plum tailored looks"
          className="absolute inset-0 w-full h-full object-cover object-[70%_20%]"
        />
        {/* Measured scrim keeping bright portrait intact while guaranteeing WCAG AA text contrast */}
        <div
          className="absolute inset-0 bg-gradient-to-t lg:bg-gradient-to-r from-[#2D1827]/80 via-[#2D1827]/40 lg:via-[#2D1827]/25 to-transparent"
          aria-hidden="true"
        />

        <div className="relative z-10 max-w-[1360px] w-full mx-auto px-4 sm:px-6 lg:px-10 py-14 sm:py-20">
          <div className="max-w-xl space-y-5 text-white">
            <p className="text-xs font-medium tracking-[0.22em] uppercase text-[#F4DFE6]">
              Your Fashion · Your Beauty · Your Style
            </p>
            <h1 className="font-display text-[clamp(2.5rem,5vw,4.25rem)] leading-[1.03] font-semibold headline-balance text-white">
              Be Your Own Kind of Beautiful
            </h1>
            <p className="text-sm sm:text-base text-[#F7ECEF] leading-relaxed max-w-md">
              Discover refined western tailoring, pastel ethnic couture, botanical skincare,
              and velvet cosmetics curated effortlessly for every occasion.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => openDepartment('clothing')}
                className="px-7 py-3 rounded-full bg-white text-[#3C1F34] hover:bg-[#F7E8EE] text-sm font-medium transition-colors cursor-pointer"
              >
                Shop Fashion
              </button>
              <button
                type="button"
                onClick={() => openDepartment('makeup')}
                className="px-7 py-3 rounded-full border border-white/80 text-white hover:bg-white/15 backdrop-blur-xs text-sm font-medium transition-colors cursor-pointer"
              >
                Explore Beauty
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Shop by Category Editorial Grid */}
      <section className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 py-16 sm:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-[#9C5C54] font-medium mb-1.5">
              Curated Departments
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#3C1F34]">
              Shop by Category
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-[#6E5666]">
            <button type="button" onClick={() => openDepartment('haircare')} className="hover:text-[#3C1F34] cursor-pointer">Haircare</button>
            <button type="button" onClick={() => openDepartment('gifts')} className="hover:text-[#3C1F34] cursor-pointer">Gift Sets</button>
            <button type="button" onClick={() => openDepartment('new')} className="hover:text-[#3C1F34] cursor-pointer">New Arrivals</button>
            <button type="button" onClick={() => openDepartment('all')} className="text-[#3C1F34] inline-flex items-center gap-1 hover:underline cursor-pointer">
              View All <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {featuredDepts.map((dept) => (
            <button
              key={dept.id}
              type="button"
              onClick={() => openDepartment(dept.id)}
              className="group relative aspect-[4/3] rounded-2xl overflow-hidden text-left bg-[#FAF4F6] cursor-pointer"
            >
              <SafeImage
                src={dept.imageUrl || ASSETS.western}
                alt={dept.label}
                className={`w-full h-full object-cover ${dept.imageFocus || 'object-top'} transition-transform duration-500 group-hover:scale-[1.04]`}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#2D1827]/75 via-[#2D1827]/20 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-4 sm:p-6 text-white">
                <h3 className="font-display text-xl sm:text-2xl font-semibold leading-tight">
                  {dept.label}
                </h3>
                <p className="text-xs text-[#F3E6EB] mt-1 hidden sm:block">
                  {dept.subtitle}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 3. Featured & Trending Collections */}
      <section className="bg-[#FAF4F6]/65 border-y border-[#E9DDE2]/70 py-16 sm:py-20">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-[#9C5C54] font-medium mb-1.5">
                {profile?.stylePreference ? `Tailored for ${profile.stylePreference}` : 'Signature Edit'}
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#3C1F34]">
                Featured Pieces
              </h2>
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {COLLECTION_TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-4 py-2 rounded-full text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    activeTab === tab.id
                      ? 'bg-[#3C1F34] text-white'
                      : 'bg-white text-[#5A4252] border border-[#E9DDE2] hover:border-[#3C1F34]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
            {curatedProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          <div className="mt-10 text-center">
            <button
              type="button"
              onClick={() => openDepartment(activeTab === 'budget' ? 'budget' : activeTab === 'new' ? 'new' : 'all')}
              className="px-8 py-3 rounded-full border border-[#3C1F34] text-[#3C1F34] hover:bg-[#3C1F34] hover:text-white text-sm font-medium transition-colors cursor-pointer"
            >
              Browse Full Catalog
            </button>
          </div>
        </div>
      </section>

      {/* 4. Editorial Offers, Style Quiz & Curated Looks Split */}
      <section className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 py-16 sm:py-20">
        <div className="grid lg:grid-cols-2 gap-6 sm:gap-8 items-stretch">
          <div className="rounded-3xl overflow-hidden bg-gradient-to-br from-[#F6E8EE] via-[#F2EEF8] to-[#F7F0EA] p-8 sm:p-12 flex flex-col justify-between gap-8 border border-[#E9DDE2]">
            <div className="space-y-3">
              <p className="text-xs uppercase tracking-[0.2em] text-[#9C5C54] font-medium">
                Seasonal Offers
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#3C1F34] headline-balance">
                Flat 50% Off Fashion &amp; Curated Beauty Combos
              </h2>
              <p className="text-sm text-[#6E5666] leading-relaxed max-w-md">
                Enjoy extra 10% off your first order with code <strong className="text-[#3C1F34]">GLAM10</strong>,
                plus savings on our velvet makeup edits and botanical skincare trios.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => navigate('offers')}
                className="px-6 py-3 rounded-full bg-[#3C1F34] hover:bg-[#532C48] text-white text-sm font-medium transition-colors cursor-pointer"
              >
                View All Offers
              </button>
              <button
                type="button"
                onClick={() => openDepartment('gifts')}
                className="px-6 py-3 rounded-full bg-white text-[#3C1F34] border border-[#E2D2D8] hover:border-[#3C1F34] text-sm font-medium transition-colors cursor-pointer"
              >
                Shop Gift Sets
              </button>
            </div>
          </div>

          <div className="relative rounded-3xl overflow-hidden min-h-[340px] flex items-end bg-[#EFE4E8]">
            <SafeImage
              src={ASSETS.blushAnarkali}
              alt="Personal Style Quiz and Curated Looks"
              className="absolute inset-0 w-full h-full object-cover object-top"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#2D1827]/85 via-[#2D1827]/35 to-transparent" />
            <div className="relative z-10 p-8 sm:p-10 text-white space-y-3">
              <p className="text-xs uppercase tracking-[0.2em] text-[#F4DFE6] font-medium">
                Personal Styling
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold headline-balance">
                Discover Your Signature Aesthetic
              </h2>
              <p className="text-sm text-[#F3E6EB] max-w-md">
                Take our quick four-step style quiz or shop complete head-to-toe outfit pairings.
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => navigate('quiz')}
                  className="px-6 py-2.5 rounded-full bg-white text-[#3C1F34] hover:bg-[#F7E8EE] text-xs font-medium cursor-pointer"
                >
                  Take Style Quiz
                </button>
                <button
                  type="button"
                  onClick={() => navigate('looks')}
                  className="px-6 py-2.5 rounded-full border border-white/80 text-white hover:bg-white/15 text-xs font-medium cursor-pointer"
                >
                  Shop Curated Looks
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Recently Viewed (only rendered when user has viewed products) */}
      {recentProducts.length > 0 && (
        <section className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 pb-20">
          <div className="flex items-end justify-between mb-8">
            <h2 className="font-display text-3xl font-semibold text-[#3C1F34]">
              Recently Viewed
            </h2>
            <button
              type="button"
              onClick={() => openDepartment('all')}
              className="text-xs font-medium text-[#3C1F34] hover:underline cursor-pointer"
            >
              Continue shopping
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {recentProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
