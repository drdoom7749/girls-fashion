import React, { useMemo, useState } from 'react';
import { ArrowRight, ShoppingBag } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { CURATED_LOOKS } from '../data/catalog';
import { updateUserProfile } from '../lib/firestoreService';
import { formatINR } from '../lib/validation';
import { SafeImage } from '../components/SafeImage';
import { ProductCard } from '../components/ProductCard';

export const LooksPage: React.FC = () => {
  const { products, addToCart, showToast, navigate } = useStore();

  const handleAddLook = (ids: string[], title: string) => {
    const items = ids
      .map((id) => products.find((p) => p.id === id))
      .filter((p): p is NonNullable<typeof p> => Boolean(p));
    for (const p of items) {
      addToCart(p, p.sizes[0] || 'Free Size', p.colors[0]?.name || 'Default', 1, false);
    }
    showToast(`Added "${title}" (${items.length} pieces) to bag`, 'success');
  };

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 py-10 sm:py-14 space-y-12">
      <div className="max-w-2xl space-y-2">
        <p className="text-xs uppercase tracking-[0.2em] text-[#9C5C54] font-medium">
          Virtual Style Inspiration
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#3C1F34]">
          Curated Complete Looks
        </h1>
        <p className="text-sm text-[#6E5666] leading-relaxed">
          Styled outfit combinations uniting fashion, footwear, jewellery, and matching beauty shades.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        {CURATED_LOOKS.map((look) => {
          const items = look.productIds
            .map((id) => products.find((p) => p.id === id))
            .filter((p): p is NonNullable<typeof p> => Boolean(p));
          const bundlePrice = items.reduce((s, p) => s + p.price, 0);

          return (
            <article
              key={look.id}
              className="bg-white rounded-3xl overflow-hidden border border-[#E9DDE2] flex flex-col"
            >
              <div className="relative aspect-[4/3] bg-[#FAF4F6]">
                <SafeImage
                  src={look.imageUrl}
                  alt={look.title}
                  className="w-full h-full object-cover object-top"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#2D1827]/75 via-transparent to-transparent" />
                <div className="absolute bottom-5 left-6 right-6 text-white">
                  <p className="text-[11px] uppercase tracking-[0.2em] text-[#F4DFE6]">
                    {look.occasion} · {look.styleTag}
                  </p>
                  <h2 className="font-display text-3xl font-semibold mt-0.5">{look.title}</h2>
                </div>
              </div>

              <div className="p-6 flex flex-col flex-1 gap-4">
                <p className="text-sm text-[#6E5666]">{look.description}</p>

                <div className="space-y-2 border-y border-[#E9DDE2] py-3">
                  {items.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => navigate('product', { productId: item.id })}
                      className="w-full flex items-center justify-between text-xs hover:text-[#3C1F34] text-left py-1 cursor-pointer"
                    >
                      <span className="font-medium text-[#3C1F34] truncate pr-3">{item.name}</span>
                      <span className="tabular-nums text-[#6E5666] shrink-0">{formatINR(item.price)}</span>
                    </button>
                  ))}
                </div>

                <div className="mt-auto flex items-center justify-between gap-4 pt-1">
                  <div className="tabular-nums">
                    <p className="text-[11px] text-[#6E5666]">Complete look total</p>
                    <p className="text-lg font-semibold text-[#3C1F34]">{formatINR(bundlePrice)}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleAddLook(look.productIds, look.title)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#3C1F34] hover:bg-[#532C48] text-white text-xs font-medium cursor-pointer"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" /> Add Look to Bag
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};

const QUIZ_QUESTIONS = [
  {
    q: 'Which palette feels most like you?',
    options: [
      { label: 'Blush pink, ivory & soft satin', style: 'Romantic Pastel' },
      { label: 'Deep plum, monochrome beige & sharp cuts', style: 'Minimalist Chic' },
      { label: 'Pastel lavender, rose gold & embroidery', style: 'Festive Luxe' },
      { label: 'Berry lips, shimmer eyes & sleek silhouettes', style: 'Bold Glam' },
    ],
  },
  {
    q: 'Where are you dressing up for next?',
    options: [
      { label: 'Sunday brunch or gallery walk', style: 'Romantic Pastel' },
      { label: 'Work meetings or city dinners', style: 'Minimalist Chic' },
      { label: 'Wedding guest or festive soirée', style: 'Festive Luxe' },
      { label: 'Birthday party or night out', style: 'Bold Glam' },
    ],
  },
  {
    q: 'Pick your go-to beauty finish:',
    options: [
      { label: 'Dewy skincare & sheer petal gloss', style: 'Romantic Pastel' },
      { label: 'Natural silk foundation & nude lip', style: 'Minimalist Chic' },
      { label: 'Luminous rose glow & soft blush', style: 'Festive Luxe' },
      { label: 'Velvet plum lipstick & sculpted eyes', style: 'Bold Glam' },
    ],
  },
];

export const StyleQuizPage: React.FC = () => {
  const { products, user, refreshProfile, showToast, openDepartment } = useStore();
  const [step, setStep] = useState(0);
  const [tally, setTally] = useState<Record<string, number>>({});
  const [resultStyle, setResultStyle] = useState<string | null>(null);

  const handleAnswer = async (style: string) => {
    const nextTally = { ...tally, [style]: (tally[style] || 0) + 1 };
    setTally(nextTally);
    if (step + 1 < QUIZ_QUESTIONS.length) {
      setStep(step + 1);
      return;
    }
    const winner = Object.entries(nextTally).sort((a, b) => b[1] - a[1])[0]?.[0] || 'Romantic Pastel';
    setResultStyle(winner);
    if (user) {
      try {
        await updateUserProfile(user.uid, { stylePreference: winner });
        refreshProfile({ stylePreference: winner });
        showToast(`Saved "${winner}" to your profile`, 'success');
      } catch {
        // Non-blocking
      }
    }
  };

  const recommended = useMemo(() => {
    if (!resultStyle) return [];
    if (resultStyle === 'Festive Luxe') {
      return products.filter((p) => p.department === 'ethnic' || p.occasion === 'Wedding').slice(0, 3);
    }
    if (resultStyle === 'Bold Glam') {
      return products.filter((p) => p.occasion === 'Party' || p.department === 'makeup').slice(0, 3);
    }
    if (resultStyle === 'Minimalist Chic') {
      return products.filter((p) => p.occasion === 'Office' || p.department === 'accessories').slice(0, 3);
    }
    return products.filter((p) => p.department === 'skincare' || p.department === 'clothing').slice(0, 3);
  }, [products, resultStyle]);

  return (
    <div className="max-w-[1100px] mx-auto px-4 sm:px-6 lg:px-10 py-12 sm:py-16">
      {!resultStyle ? (
        <div className="max-w-2xl mx-auto bg-gradient-to-br from-[#F7E8EF] via-[#F3EEF8] to-[#F7F0EA] rounded-3xl p-8 sm:p-12 border border-[#E9DDE2] space-y-8">
          <div className="space-y-2">
            <p className="text-xs uppercase tracking-[0.2em] text-[#9C5C54] font-medium">
              Question {step + 1} of {QUIZ_QUESTIONS.length}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#3C1F34]">
              {QUIZ_QUESTIONS[step].q}
            </h1>
          </div>

          <div className="grid sm:grid-cols-2 gap-3.5">
            {QUIZ_QUESTIONS[step].options.map((opt) => (
              <button
                key={opt.label}
                type="button"
                onClick={() => void handleAnswer(opt.style)}
                className="text-left p-5 rounded-2xl bg-white border border-[#E2D2D8] hover:border-[#3C1F34] hover:-translate-y-0.5 transition-all text-sm font-medium text-[#3C1F34] cursor-pointer"
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-10">
          <div className="bg-gradient-to-br from-[#F7E8EF] via-[#F3EEF8] to-[#F7F0EA] rounded-3xl p-8 sm:p-12 border border-[#E9DDE2] flex flex-col sm:flex-row sm:items-end justify-between gap-6">
            <div className="space-y-2">
              <p className="text-xs uppercase tracking-[0.2em] text-[#9C5C54] font-medium">
                Your Signature Aesthetic
              </p>
              <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#3C1F34]">
                {resultStyle}
              </h1>
              <p className="text-sm text-[#6E5666] max-w-lg">
                We curated fashion, beauty, and accessory pieces matched to your palette and mood.
              </p>
            </div>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => {
                  setStep(0);
                  setTally({});
                  setResultStyle(null);
                }}
                className="px-5 py-2.5 rounded-full bg-white border border-[#E2D2D8] text-xs font-medium text-[#3C1F34] cursor-pointer"
              >
                Retake Quiz
              </button>
              <button
                type="button"
                onClick={() => openDepartment('all')}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#3C1F34] text-white text-xs font-medium cursor-pointer"
              >
                Shop All <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {recommended.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
