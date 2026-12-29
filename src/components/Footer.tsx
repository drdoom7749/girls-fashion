import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { subscribeNewsletter } from '../lib/firestoreService';
import { isValidEmail } from '../lib/validation';

export const Footer: React.FC = () => {
  const { openDepartment, navigate, setInfoModalTopic, user, showToast, isAdmin } = useStore();
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidEmail(email)) {
      showToast('Please enter a valid email address.', 'error');
      return;
    }
    if (!user || !user.emailVerified) {
      showToast('Please sign in first to save your newsletter subscription.', 'info');
      navigate('account');
      return;
    }
    setSubmitting(true);
    try {
      await subscribeNewsletter(email, user.uid);
      setEmail('');
      showToast('Welcome to GLAMORA private edits & drops.', 'success');
    } catch {
      showToast('Could not save subscription right now.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className="bg-[#FAF4F6] border-t border-[#E9DDE2] text-[#3C1F34]">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 py-14 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-4">
            <button
              type="button"
              onClick={() => navigate('home')}
              className="font-display text-3xl font-semibold tracking-[0.14em] text-[#3C1F34] hover:opacity-80 transition-opacity cursor-pointer"
            >
              GLAMORA
            </button>
            <p className="text-sm text-[#6E5666] leading-relaxed max-w-sm">
              Your Fashion, Your Beauty, Your Style. A curated destination for contemporary western
              wear, pastel ethnic couture, botanical skincare, velvet cosmetics, and timeless
              accessories.
            </p>
            <div className="pt-2">
              <p className="text-xs font-medium text-[#3C1F34] mb-2.5">
                Receive new arrivals &amp; private offers
              </p>
              <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-2 max-w-sm">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  aria-label="Email address for newsletter"
                  className="flex-1 px-4 py-2.5 rounded-full bg-white border border-[#E2D2D8] text-sm text-[#3C1F34] placeholder:text-[#9A8392] focus:outline-none focus:border-[#3C1F34]"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2.5 rounded-full bg-[#3C1F34] hover:bg-[#532C48] disabled:opacity-60 text-white text-xs font-medium whitespace-nowrap transition-colors cursor-pointer"
                >
                  {submitting ? 'Saving...' : 'Subscribe'}
                </button>
              </form>
            </div>
          </div>

          {/* Shop Categories */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-xs font-semibold tracking-wider uppercase text-[#3C1F34]">
              Shop
            </h3>
            <ul className="space-y-2.5 text-sm text-[#6E5666]">
              <li><button type="button" onClick={() => openDepartment('clothing')} className="hover:text-[#3C1F34] cursor-pointer">Clothing</button></li>
              <li><button type="button" onClick={() => openDepartment('ethnic')} className="hover:text-[#3C1F34] cursor-pointer">Ethnic Wear</button></li>
              <li><button type="button" onClick={() => openDepartment('makeup')} className="hover:text-[#3C1F34] cursor-pointer">Makeup</button></li>
              <li><button type="button" onClick={() => openDepartment('skincare')} className="hover:text-[#3C1F34] cursor-pointer">Skincare</button></li>
              <li><button type="button" onClick={() => openDepartment('accessories')} className="hover:text-[#3C1F34] cursor-pointer">Jewellery &amp; Bags</button></li>
              <li><button type="button" onClick={() => openDepartment('footwear')} className="hover:text-[#3C1F34] cursor-pointer">Footwear</button></li>
            </ul>
          </div>

          {/* Experience */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-xs font-semibold tracking-wider uppercase text-[#3C1F34]">
              Discover
            </h3>
            <ul className="space-y-2.5 text-sm text-[#6E5666]">
              <li><button type="button" onClick={() => openDepartment('new')} className="hover:text-[#3C1F34] cursor-pointer">New Arrivals</button></li>
              <li><button type="button" onClick={() => navigate('looks')} className="hover:text-[#3C1F34] cursor-pointer">Curated Looks</button></li>
              <li><button type="button" onClick={() => navigate('quiz')} className="hover:text-[#3C1F34] cursor-pointer">Style Quiz</button></li>
              <li><button type="button" onClick={() => navigate('compare')} className="hover:text-[#3C1F34] cursor-pointer">Compare Prices</button></li>
              <li><button type="button" onClick={() => navigate('offers')} className="hover:text-[#3C1F34] cursor-pointer">Offers &amp; Combos</button></li>
              <li><button type="button" onClick={() => openDepartment('gifts')} className="hover:text-[#3C1F34] cursor-pointer">Gift Collection</button></li>
              {isAdmin && (
                <li><button type="button" onClick={() => navigate('admin')} className="text-[#9C5C54] font-medium hover:underline cursor-pointer">Admin Dashboard</button></li>
              )}
            </ul>
          </div>

          {/* Support */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-xs font-semibold tracking-wider uppercase text-[#3C1F34]">
              Customer Care
            </h3>
            <ul className="space-y-2.5 text-sm text-[#6E5666]">
              {['Contact Us', 'FAQs', 'Shipping Policy', 'Return Policy', 'Refund Policy', 'Privacy Policy', 'Terms & Conditions'].map((topic) => (
                <li key={topic}>
                  <button
                    type="button"
                    onClick={() => setInfoModalTopic(topic)}
                    className="hover:text-[#3C1F34] cursor-pointer"
                  >
                    {topic}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Connect */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-xs font-semibold tracking-wider uppercase text-[#3C1F34]">
              Connect
            </h3>
            <ul className="space-y-2.5 text-sm text-[#6E5666]">
              {['Instagram', 'Pinterest', 'Facebook', 'YouTube'].map((channel) => (
                <li key={channel}>
                  <button
                    type="button"
                    onClick={() => setInfoModalTopic(`Follow us on ${channel}`)}
                    className="hover:text-[#3C1F34] cursor-pointer"
                  >
                    {channel}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[#E9DDE2] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#6E5666]">
          <p>© {new Date().getFullYear()} GLAMORA. All rights reserved.</p>
          <p>Your Fashion · Your Beauty · Your Style</p>
        </div>
      </div>
    </footer>
  );
};
