import React, { useEffect, useState } from 'react';
import { Heart, ShoppingBag, Star, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { calcDiscountPercent, formatINR } from '../lib/validation';
import { SafeImage } from './SafeImage';

export const QuickViewModal: React.FC = () => {
  const {
    quickViewProduct: product,
    setQuickViewProduct,
    addToCart,
    isWishlisted,
    toggleWishlist,
    navigate,
  } = useStore();
  const [size, setSize] = useState('');
  const [color, setColor] = useState('');

  useEffect(() => {
    if (product) {
      setSize(product.sizes[0] || 'Free Size');
      setColor(product.colors[0]?.name || 'Default');
    }
  }, [product]);

  if (!product) return null;

  const discount = calcDiscountPercent(product.price, product.originalPrice);
  const saved = isWishlisted(product.id);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-[#2D1827]/45 backdrop-blur-sm"
        onClick={() => setQuickViewProduct(null)}
      />
      <div className="relative w-full max-w-3xl bg-[#FFFCFA] rounded-3xl overflow-hidden shadow-2xl border border-[#E9DDE2] grid md:grid-cols-2">
        <button
          type="button"
          onClick={() => setQuickViewProduct(null)}
          aria-label="Close quick view"
          className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-white/90 text-[#3C1F34] flex items-center justify-center hover:bg-white cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="bg-[#FAF4F6] aspect-[4/5] md:aspect-auto">
          <SafeImage
            src={product.imageUrl}
            alt={product.name}
            className={`w-full h-full object-cover ${product.imageFocus || 'object-top'}`}
          />
        </div>

        <div className="p-6 sm:p-8 flex flex-col gap-4 max-h-[80vh] overflow-y-auto">
          <div>
            <p className="text-[11px] uppercase tracking-wider text-[#6E5666] font-medium">
              {product.brand} · {product.category}
            </p>
            <h2 className="font-display text-2xl sm:text-3xl text-[#3C1F34] mt-1 leading-tight">
              {product.name}
            </h2>
            <div className="flex items-center gap-2 mt-2 text-xs text-[#6E5666] tabular-nums">
              <span className="inline-flex items-center gap-1 text-[#3C1F34] font-medium">
                <Star className="w-3.5 h-3.5 text-[#B77D72]" fill="#B77D72" />
                {product.rating.toFixed(1)}
              </span>
              <span>·</span>
              <span>{product.reviewCount} reviews</span>
            </div>
          </div>

          <div className="flex items-baseline gap-2.5 tabular-nums">
            <span className="text-xl font-semibold text-[#3C1F34]">{formatINR(product.price)}</span>
            {product.originalPrice > product.price && (
              <>
                <span className="text-sm text-[#8E7786] line-through">{formatINR(product.originalPrice)}</span>
                <span className="text-xs font-medium text-[#9C5C54]">{discount}% off</span>
              </>
            )}
          </div>

          <p className="text-sm text-[#6E5666] leading-relaxed">{product.description}</p>

          {/* Shade / Color Selector */}
          {product.colors.length > 0 && (
            <div>
              <p className="text-xs font-medium text-[#3C1F34] mb-2">
                Shade / Color: <span className="font-normal text-[#6E5666]">{color}</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {product.colors.map((c) => (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => setColor(c.name)}
                    title={c.name}
                    className={`w-7 h-7 rounded-full border-2 transition-transform cursor-pointer ${
                      color === c.name ? 'border-[#3C1F34] scale-110' : 'border-transparent ring-1 ring-black/15'
                    }`}
                    style={{ backgroundColor: c.hex }}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Size Selector */}
          <div>
            <p className="text-xs font-medium text-[#3C1F34] mb-2">Size</p>
            <div className="flex flex-wrap gap-2">
              {product.sizes.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSize(s)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                    size === s
                      ? 'bg-[#3C1F34] border-[#3C1F34] text-white'
                      : 'border-[#E2D2D8] text-[#3C1F34] hover:border-[#3C1F34]'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => {
                addToCart(product, size, color, 1, true);
                setQuickViewProduct(null);
              }}
              className="flex-1 py-3 rounded-full bg-[#3C1F34] hover:bg-[#532C48] text-white text-sm font-medium inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" /> Add to Bag
            </button>
            <button
              type="button"
              onClick={() => toggleWishlist(product)}
              aria-label="Toggle wishlist"
              className={`w-11 h-11 rounded-full border flex items-center justify-center cursor-pointer ${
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
              const id = product.id;
              setQuickViewProduct(null);
              navigate('product', { productId: id });
            }}
            className="text-xs font-medium text-[#3C1F34] underline underline-offset-4 hover:text-[#9C5C54] self-start cursor-pointer"
          >
            View full details, size guide &amp; reviews
          </button>
        </div>
      </div>
    </div>
  );
};
