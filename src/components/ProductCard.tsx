import React from 'react';
import { Eye, Heart, ShoppingBag, Star } from 'lucide-react';
import type { Product } from '../types/store';
import { useStore } from '../context/StoreContext';
import { calcDiscountPercent, formatINR } from '../lib/validation';
import { SafeImage } from './SafeImage';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { navigate, addToCart, isWishlisted, toggleWishlist, setQuickViewProduct } = useStore();
  const discount = calcDiscountPercent(product.price, product.originalPrice);
  const saved = isWishlisted(product.id);

  const primaryFrame = product.galleryFrames?.[0];
  const secondaryFrame = product.galleryFrames?.[1];
  const primaryFocus = primaryFrame?.objectPosition || product.imageFocus || 'object-top';
  const secondaryFocus = secondaryFrame?.objectPosition || 'object-top';

  const handleOpenProduct = () => {
    navigate('product', { productId: product.id });
  };

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    addToCart(
      product,
      product.sizes[0] || 'Free Size',
      product.colors[0]?.name || 'Default',
      1,
      true,
    );
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleWishlist(product);
  };

  const handleQuickView = (e: React.MouseEvent) => {
    e.stopPropagation();
    setQuickViewProduct(product);
  };

  return (
    <article
      onClick={handleOpenProduct}
      className="group cursor-pointer flex flex-col h-full bg-white rounded-2xl overflow-hidden border border-[#E9DDE2]/70 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_34px_-16px_rgba(60,31,52,0.18)]"
    >
      {/* Portrait 4:5 editorial fashion ratio matching Zara / Myntra / Nykaa */}
      <div className="relative aspect-[4/5] bg-[#FAF4F6] overflow-hidden">
        <SafeImage
          src={product.imageUrl}
          alt={primaryFrame?.alt || product.name}
          fallbackLabel={product.name}
          className={`w-full h-full object-cover ${primaryFocus} transition-all duration-500 ease-out group-hover:scale-[1.02] ${
            secondaryFrame ? 'group-hover:opacity-0' : ''
          }`}
        />

        {/* Secondary angle crossfade reveal on hover (same product gallery) */}
        {secondaryFrame && (
          <SafeImage
            src={secondaryFrame.url}
            alt={secondaryFrame.alt}
            fallbackLabel={product.name}
            className={`absolute inset-0 w-full h-full object-cover ${secondaryFocus} opacity-0 group-hover:opacity-100 transition-opacity duration-500 ease-out`}
          />
        )}

        {/* Subtle single quiet corner label only when notable */}
        {(product.isNew || discount >= 40) && (
          <span className="absolute top-3 left-3 text-[11px] font-medium tracking-wide bg-white/90 backdrop-blur-sm text-[#3C1F34] px-2.5 py-1 rounded-full">
            {product.isNew ? 'New arrival' : `${discount}% off`}
          </span>
        )}

        {/* Functional icon affordances */}
        <div className="absolute top-3 right-3 flex flex-col gap-2">
          <button
            type="button"
            onClick={handleWishlist}
            aria-label={saved ? 'Remove from wishlist' : 'Add to wishlist'}
            className={`w-9 h-9 rounded-full flex items-center justify-center backdrop-blur-sm transition-colors cursor-pointer ${
              saved
                ? 'bg-[#3C1F34] text-white'
                : 'bg-white/90 text-[#3C1F34] hover:bg-white'
            }`}
          >
            <Heart className="w-4 h-4" fill={saved ? 'currentColor' : 'none'} strokeWidth={1.7} />
          </button>
          <button
            type="button"
            onClick={handleQuickView}
            aria-label={`Quick view ${product.name}`}
            className="w-9 h-9 rounded-full bg-white/90 text-[#3C1F34] hover:bg-white flex items-center justify-center backdrop-blur-sm opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity cursor-pointer"
          >
            <Eye className="w-4 h-4" strokeWidth={1.7} />
          </button>
        </div>

        {/* Hover quick add bar */}
        <div className="absolute inset-x-3 bottom-3 translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-200">
          <button
            type="button"
            onClick={handleQuickAdd}
            className="w-full py-2.5 px-4 rounded-full bg-[#3C1F34]/95 hover:bg-[#3C1F34] text-white text-xs font-medium flex items-center justify-center gap-2 cursor-pointer"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            Add to bag
          </button>
        </div>
      </div>

      <div className="flex flex-col flex-1 p-4 gap-1.5">
        {/* Zero-pill quiet metadata line */}
        <div className="flex items-center justify-between gap-2 text-[11px] text-[#6E5666]">
          <span className="truncate font-medium tracking-wider uppercase">{product.brand}</span>
          <span className="flex items-center gap-1 shrink-0 tabular-nums">
            <Star className="w-3 h-3 text-[#B77D72]" fill="#B77D72" />
            {product.rating.toFixed(1)}
          </span>
        </div>

        <h3 className="text-[15px] font-semibold text-[#2D1827] leading-snug line-clamp-2 min-h-[2.6rem]">
          {product.name}
        </h3>

        <div className="flex items-center gap-2 text-xs text-[#6E5666] mt-0.5">
          <span className="truncate">{product.category}</span>
          {product.colors.length > 0 && (
            <>
              <span aria-hidden="true">·</span>
              <span className="flex items-center gap-1 shrink-0">
                {product.colors.slice(0, 3).map((c) => (
                  <span
                    key={c.name}
                    title={c.name}
                    className="w-2.5 h-2.5 rounded-full border border-black/10 inline-block"
                    style={{ backgroundColor: c.hex }}
                  />
                ))}
              </span>
            </>
          )}
        </div>

        <div className="mt-auto pt-2 flex items-baseline gap-2 tabular-nums">
          <span className="text-[15px] font-semibold text-[#3C1F34]">
            {formatINR(product.price)}
          </span>
          {product.originalPrice > product.price && (
            <>
              <span className="text-xs text-[#8E7786] line-through">
                {formatINR(product.originalPrice)}
              </span>
              <span className="text-xs text-[#9C5C54] font-medium">
                {discount}% off
              </span>
            </>
          )}
        </div>
      </div>
    </article>
  );
};
