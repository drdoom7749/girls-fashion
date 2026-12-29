import React from 'react';
import { CheckCircle2, Info, X, AlertCircle } from 'lucide-react';
import { useStore } from '../context/StoreContext';

const INFO_CONTENT: Record<string, { title: string; body: string[] }> = {
  'Contact Us': {
    title: 'Contact GLAMORA Care',
    body: [
      'Email: concierge@glamora.store · Hours: Monday to Saturday, 10:00 AM – 7:00 PM IST.',
      'For order tracking or sizing guidance, sign in to your Account dashboard to view real-time order updates.',
    ],
  },
  FAQs: {
    title: 'Frequently Asked Questions',
    body: [
      'Shipping is complimentary on all orders above ₹1,499 after coupon discounts.',
      'Clothing and footwear can be exchanged or returned unworn with original tags within 14 days of delivery.',
      'All cosmetics and skincare products are authenticity-verified, cruelty-free, and shipped in protective insulated packaging.',
    ],
  },
  'Shipping Policy': {
    title: 'Shipping Policy',
    body: [
      'Standard orders dispatch within 24–48 business hours. Metro deliveries arrive in 2–4 business days; other Indian PIN codes in 4–7 business days.',
      'Orders below ₹1,499 incur a flat ₹99 delivery fee.',
    ],
  },
  'Return Policy': {
    title: 'Return & Exchange Policy',
    body: [
      'We offer hassle-free 14-day returns and size exchanges on apparel, ethnic wear, bags, and footwear in unworn condition with original tags.',
      'For hygiene reasons, opened makeup, skincare, and haircare items are eligible for return only if damaged or incorrect upon arrival.',
    ],
  },
  'Refund Policy': {
    title: 'Refund Policy',
    body: [
      'Once returned items pass quality inspection, approved refunds are initiated within 3–5 business days to the original payment method or bank account for Cash on Delivery orders.',
    ],
  },
  'Privacy Policy': {
    title: 'Privacy & Data Protection',
    body: [
      'Your profile, saved addresses, wishlist, cart, and order history are strictly scoped to your authenticated account inside Cloud Firestore.',
      'Personalized style recommendations use your browsing preferences only when you opt in via your Account settings.',
    ],
  },
  'Terms & Conditions': {
    title: 'Terms & Conditions',
    body: [
      'Prices include applicable GST. Promotional coupon codes cannot be combined unless explicitly stated.',
      'Online payment gateways require live merchant credentials; when unavailable, orders placed with UPI/Card/Net Banking remain awaiting gateway confirmation without charging your account.',
    ],
  },
};

export const ToastStack: React.FC = () => {
  const { toasts, dismissToast } = useStore();
  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-[60] flex flex-col gap-2 max-w-xs w-full pointer-events-none">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`pointer-events-auto flex items-center gap-2.5 px-4 py-3 rounded-2xl shadow-lg border text-xs font-medium bg-white ${
            t.tone === 'error'
              ? 'border-[#E6B8B8] text-[#7D2B2B]'
              : t.tone === 'success'
              ? 'border-[#D9C7D4] text-[#3C1F34]'
              : 'border-[#E9DDE2] text-[#3C1F34]'
          }`}
        >
          {t.tone === 'error' ? (
            <AlertCircle className="w-4 h-4 shrink-0 text-[#9C3E3E]" />
          ) : t.tone === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0 text-[#B77D72]" />
          ) : (
            <Info className="w-4 h-4 shrink-0 text-[#6E5666]" />
          )}
          <span className="flex-1 leading-snug">{t.text}</span>
          <button
            type="button"
            onClick={() => dismissToast(t.id)}
            aria-label="Dismiss notification"
            className="p-0.5 text-[#8E7786] hover:text-[#3C1F34] cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
};

export const InfoModal: React.FC = () => {
  const { infoModalTopic, setInfoModalTopic } = useStore();
  if (!infoModalTopic) return null;

  const entry = INFO_CONTENT[infoModalTopic] || {
    title: infoModalTopic,
    body: [
      'Connect with GLAMORA for daily pastel outfit inspiration, beauty tutorials, and seasonal drops.',
      'Reach our concierge team anytime at concierge@glamora.store.',
    ],
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-[#2D1827]/45 backdrop-blur-sm"
        onClick={() => setInfoModalTopic(null)}
      />
      <div className="relative w-full max-w-lg bg-[#FFFCFA] rounded-3xl p-7 shadow-2xl border border-[#E9DDE2] space-y-4">
        <div className="flex items-start justify-between gap-4">
          <h2 className="font-display text-3xl text-[#3C1F34]">{entry.title}</h2>
          <button
            type="button"
            onClick={() => setInfoModalTopic(null)}
            aria-label="Close modal"
            className="p-2 rounded-full hover:bg-[#F5E6EC] text-[#3C1F34] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="space-y-3 text-sm text-[#6E5666] leading-relaxed">
          {entry.body.map((para, idx) => (
            <p key={idx}>{para}</p>
          ))}
        </div>
        <div className="pt-2">
          <button
            type="button"
            onClick={() => setInfoModalTopic(null)}
            className="px-6 py-2.5 rounded-full bg-[#3C1F34] text-white text-xs font-medium cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
