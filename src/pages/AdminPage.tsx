import React, { useEffect, useState } from 'react';
import {
  Database,
  Image as ImageIcon,
  LayoutDashboard,
  MessageSquare,
  Package,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
  Users,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ASSETS, STARTER_CATALOG } from '../data/catalog';
import {
  deleteBanner,
  deleteCoupon,
  deleteFirestoreProduct,
  deleteReview,
  fetchAllOrders,
  fetchAllReviews,
  fetchAllUsers,
  fetchNewsletterSubscribers,
  saveBanner,
  saveCoupon,
  saveFirestoreProduct,
  seedStarterProductsBatch,
  updateOrderStatus,
} from '../lib/firestoreService';
import {
  fetchSupabaseAdminPurchases,
  mergeOrders,
  updateSupabasePurchaseStatus,
} from '../lib/supabaseService';
import { formatINR } from '../lib/validation';
import type {
  DepartmentId,
  NewsletterRecord,
  OrderRecord,
  OrderStatus,
  Product,
  ReviewRecord,
  UserProfile,
} from '../types/store';

type AdminTab = 'overview' | 'products' | 'media' | 'orders' | 'coupons' | 'banners' | 'customers' | 'reviews';

export const AdminPage: React.FC = () => {
  const {
    user,
    isAdmin,
    loginWithGoogle,
    products,
    refreshCatalog,
    coupons,
    refreshCoupons,
    banners,
    refreshBanners,
    showToast,
  } = useStore();

  const [tab, setTab] = useState<AdminTab>('overview');
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [customers, setCustomers] = useState<UserProfile[]>([]);
  const [reviews, setReviews] = useState<ReviewRecord[]>([]);
  const [subscribers, setSubscribers] = useState<NewsletterRecord[]>([]);
  const [loading, setLoading] = useState(false);

  // Add Product form
  const [pName, setPName] = useState('');
  const [pBrand, setPBrand] = useState('GLAMORA Studio');
  const [pDept, setPDept] = useState<DepartmentId>('clothing');
  const [pCat, setPCat] = useState('Dresses');
  const [pPrice, setPPrice] = useState('1999');
  const [pOrig, setPOrig] = useState('3499');
  const [pStock, setPStock] = useState('25');
  const [pDesc, setPDesc] = useState('');
  const [pImage, setPImage] = useState<string>(ASSETS.western);

  // Coupon form
  const [cCode, setCCode] = useState('');
  const [cTitle, setCTitle] = useState('');
  const [cPercent, setCPercent] = useState('15');
  const [cMax, setCMax] = useState('700');
  const [cMin, setCMin] = useState('999');

  // Banner form
  const [bTitle, setBTitle] = useState('');
  const [bSub, setBSub] = useState('');
  const [bCode, setBCode] = useState('');

  // Media Library editor
  const [mediaProductId, setMediaProductId] = useState<string>('');
  const [mMainUrl, setMMainUrl] = useState('');
  const [mGalleryText, setMGalleryText] = useState('');
  const [mSource, setMSource] = useState('');
  const [mLicense, setMLicense] = useState('');

  const selectMediaProduct = (prod: Product) => {
    setMediaProductId(prod.id);
    setMMainUrl(prod.imageUrl);
    setMGalleryText((prod.gallery || [prod.imageUrl]).join('\n'));
    setMSource(prod.imageSource || 'GLAMORA Internal Studio Preview');
    setMLicense(
      prod.imageLicense ||
        'Synthetic studio preview asset — replace with licensed brand photography before launch.',
    );
  };

  const handleSaveMedia = async (e: React.FormEvent) => {
    e.preventDefault();
    const target = products.find((p) => p.id === mediaProductId);
    if (!target || !mMainUrl.trim()) {
      showToast('Select a product and provide a valid main image URL.', 'error');
      return;
    }
    const galleryList = mGalleryText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .slice(0, 8);
    try {
      await saveFirestoreProduct({
        ...target,
        imageUrl: mMainUrl.trim(),
        gallery: galleryList.length > 0 ? galleryList : [mMainUrl.trim()],
        imageSource: mSource.trim() || 'Verified Brand Studio',
        imageLicense: mLicense.trim() || 'Commercial e-commerce license verified.',
      });
      await refreshCatalog();
      showToast(`Updated gallery & provenance for ${target.name}`, 'success');
    } catch {
      showToast('Could not save product media to Firestore.', 'error');
    }
  };

  const loadAdminData = async () => {
    setLoading(true);
    try {
      const [ord, supaRes, usr, rev, sub] = await Promise.all([
        fetchAllOrders(),
        user ? fetchSupabaseAdminPurchases(user) : Promise.resolve({ configured: false, purchases: [] }),
        fetchAllUsers(),
        fetchAllReviews(),
        fetchNewsletterSubscribers(),
      ]);
      setOrders(mergeOrders(ord, supaRes.purchases));
      setCustomers(usr);
      setReviews(rev);
      setSubscribers(sub);
    } catch {
      showToast('Some admin metrics could not be loaded.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAdmin) {
      void loadAdminData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAdmin]);

  if (!user) {
    return (
      <div className="max-w-lg mx-auto px-6 py-24 text-center space-y-5">
        <h1 className="font-display text-3xl text-[#3C1F34]">Administrator Access</h1>
        <p className="text-sm text-[#6E5666]">
          Sign in with your verified administrator Google account to manage inventory, orders, coupons, and banners.
        </p>
        <button
          type="button"
          onClick={() => void loginWithGoogle()}
          className="px-7 py-3 rounded-full bg-[#3C1F34] text-white text-sm font-medium cursor-pointer"
        >
          Sign in with Google
        </button>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="max-w-lg mx-auto px-6 py-24 text-center space-y-3">
        <h1 className="font-display text-3xl text-[#3C1F34]">Access Restricted</h1>
        <p className="text-sm text-[#6E5666]">
          Your signed-in account ({user.email}) does not have administrator permissions. Admin routes are protected by Firestore role rules.
        </p>
      </div>
    );
  }

  const totalRevenue = orders
    .filter((o) => o.status !== 'cancelled')
    .reduce((sum, o) => sum + o.total, 0);

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pName.trim().length < 2 || pDesc.trim().length < 4) {
      showToast('Enter a valid product name and description.', 'error');
      return;
    }
    try {
      const id = `prod_${Date.now()}`;
      const newProd: Omit<Product, 'source'> = {
        id,
        name: pName.trim(),
        brand: pBrand.trim(),
        department: pDept,
        category: pCat.trim(),
        price: Number(pPrice),
        originalPrice: Math.max(Number(pPrice), Number(pOrig)),
        stock: Number(pStock),
        rating: 4.8,
        reviewCount: 0,
        description: pDesc.trim(),
        imageUrl: pImage,
        sizes: ['XS', 'S', 'M', 'L', 'XL'],
        colors: [{ name: 'Blush Pink', hex: '#E3BCC0' }],
        active: true,
      };
      await saveFirestoreProduct(newProd);
      await refreshCatalog();
      setPName('');
      setPDesc('');
      showToast('Product published to Firestore', 'success');
    } catch {
      showToast('Could not save product.', 'error');
    }
  };

  const handleAddCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await saveCoupon({
        id: cCode.trim().toUpperCase(),
        code: cCode.trim().toUpperCase(),
        title: cTitle.trim(),
        discountPercent: Number(cPercent),
        maxDiscount: Number(cMax),
        minOrder: Number(cMin),
        active: true,
      });
      await refreshCoupons();
      setCCode('');
      setCTitle('');
      showToast('Coupon saved to Firestore', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Invalid coupon details', 'error');
    }
  };

  const handleAddBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await saveBanner({
        id: `banner_${Date.now()}`,
        title: bTitle.trim(),
        subtitle: bSub.trim(),
        code: bCode.trim().toUpperCase(),
        active: true,
      });
      await refreshBanners();
      setBTitle('');
      setBSub('');
      setBCode('');
      showToast('Promotional banner saved', 'success');
    } catch {
      showToast('Could not save banner.', 'error');
    }
  };

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E9DDE2]">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-[#9C5C54] font-medium">
            Protected Console
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#3C1F34]">
            GLAMORA Admin Dashboard
          </h1>
        </div>
        <button
          type="button"
          onClick={async () => {
            await seedStarterProductsBatch(STARTER_CATALOG);
            await refreshCatalog();
            showToast('Synced 8 starter catalog items to Firestore', 'success');
          }}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#3C1F34] text-xs font-medium text-[#3C1F34] hover:bg-[#3C1F34] hover:text-white transition-colors cursor-pointer"
        >
          <Database className="w-3.5 h-3.5" /> Sync Starter Products (8)
        </button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {(
          [
            { id: 'overview', label: 'Overview', icon: LayoutDashboard },
            { id: 'products', label: 'Products', icon: ShoppingBag },
            { id: 'media', label: 'Media Library', icon: ImageIcon },
            { id: 'orders', label: 'Orders', icon: Package },
            { id: 'coupons', label: 'Coupons', icon: Tag },
            { id: 'banners', label: 'Banners', icon: Plus },
            { id: 'customers', label: 'Customers', icon: Users },
            { id: 'reviews', label: 'Reviews', icon: MessageSquare },
          ] as { id: AdminTab; label: string; icon: typeof LayoutDashboard }[]
        ).map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-medium whitespace-nowrap cursor-pointer ${
                tab === item.id
                  ? 'bg-[#3C1F34] text-white'
                  : 'bg-white border border-[#E9DDE2] text-[#5A4252] hover:border-[#3C1F34]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {item.label}
            </button>
          );
        })}
      </div>

      {loading && <div className="h-24 rounded-2xl bg-[#FAF4F6] animate-pulse" />}

      {/* Overview KPIs */}
      {tab === 'overview' && (
        <div className="space-y-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {[
              { label: 'Total Orders', value: orders.length },
              { label: 'Order Revenue', value: formatINR(totalRevenue) },
              { label: 'Registered Customers', value: customers.length },
              { label: 'Active Catalog Items', value: products.length },
            ].map((kpi) => (
              <div key={kpi.label} className="bg-[#FAF4F6] rounded-2xl p-6 border border-[#E9DDE2]">
                <p className="text-xs text-[#6E5666]">{kpi.label}</p>
                <p className="font-display text-3xl sm:text-4xl font-semibold text-[#3C1F34] mt-1 tabular-nums">
                  {kpi.value}
                </p>
              </div>
            ))}
          </div>

          <div className="bg-white rounded-2xl p-6 border border-[#E9DDE2]">
            <h2 className="font-display text-2xl text-[#3C1F34] mb-4">Recent Orders</h2>
            {orders.length === 0 ? (
              <p className="text-sm text-[#6E5666]">No orders recorded yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left tabular-nums">
                  <thead>
                    <tr className="border-b border-[#E9DDE2] text-[#6E5666]">
                      <th className="py-2 pr-4">Order</th>
                      <th className="py-2 px-4">Customer</th>
                      <th className="py-2 px-4">Total</th>
                      <th className="py-2 pl-4">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E9DDE2]/60">
                    {orders.slice(0, 6).map((o) => (
                      <tr key={o.id}>
                        <td className="py-2.5 pr-4 font-semibold text-[#3C1F34]">{o.orderNumber}</td>
                        <td className="py-2.5 px-4 text-[#5A4252]">{o.customerName}</td>
                        <td className="py-2.5 px-4 text-[#3C1F34]">{formatINR(o.total)}</td>
                        <td className="py-2.5 pl-4 capitalize text-[#6E5666]">{o.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Products Manager */}
      {tab === 'products' && (
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          <form onSubmit={handleAddProduct} className="lg:col-span-4 bg-[#FAF4F6] rounded-2xl p-6 border border-[#E9DDE2] space-y-3">
            <h2 className="font-display text-2xl text-[#3C1F34]">Add New Product</h2>
            <input type="text" required value={pName} onChange={(e) => setPName(e.target.value)} placeholder="Product Name" className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#E2D2D8] text-sm" />
            <input type="text" required value={pBrand} onChange={(e) => setPBrand(e.target.value)} placeholder="Brand" className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#E2D2D8] text-sm" />
            <div className="grid grid-cols-2 gap-2">
              <select value={pDept} onChange={(e) => setPDept(e.target.value as DepartmentId)} className="px-3 py-2 rounded-xl bg-white border border-[#E2D2D8] text-xs">
                <option value="clothing">Western Wear</option>
                <option value="ethnic">Ethnic Wear</option>
                <option value="makeup">Makeup</option>
                <option value="skincare">Skincare</option>
                <option value="haircare">Haircare</option>
                <option value="accessories">Accessories</option>
                <option value="footwear">Footwear</option>
                <option value="gifts">Gift Sets</option>
              </select>
              <input type="text" required value={pCat} onChange={(e) => setPCat(e.target.value)} placeholder="Category" className="px-3 py-2 rounded-xl bg-white border border-[#E2D2D8] text-xs" />
            </div>
            <div className="grid grid-cols-3 gap-2">
              <input type="number" required value={pPrice} onChange={(e) => setPPrice(e.target.value)} placeholder="Price" className="px-3 py-2 rounded-xl bg-white border border-[#E2D2D8] text-xs" />
              <input type="number" required value={pOrig} onChange={(e) => setPOrig(e.target.value)} placeholder="MRP" className="px-3 py-2 rounded-xl bg-white border border-[#E2D2D8] text-xs" />
              <input type="number" required value={pStock} onChange={(e) => setPStock(e.target.value)} placeholder="Stock" className="px-3 py-2 rounded-xl bg-white border border-[#E2D2D8] text-xs" />
            </div>
            <select value={pImage} onChange={(e) => setPImage(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-white border border-[#E2D2D8] text-xs">
              <option value={ASSETS.western}>Western Editorial Image</option>
              <option value={ASSETS.ethnic}>Ethnic Couture Image</option>
              <option value={ASSETS.makeup}>Makeup Studio Image</option>
              <option value={ASSETS.skincare}>Skincare Botanical Image</option>
              <option value={ASSETS.accessories}>Accessories &amp; Heels Image</option>
            </select>
            <textarea rows={3} required value={pDesc} onChange={(e) => setPDesc(e.target.value)} placeholder="Product description" className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#E2D2D8] text-sm" />
            <button type="submit" className="w-full py-2.5 rounded-full bg-[#3C1F34] text-white text-xs font-medium cursor-pointer">
              Publish to Storefront
            </button>
          </form>

          <div className="lg:col-span-8 bg-white rounded-2xl border border-[#E9DDE2] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left tabular-nums">
                <thead className="bg-[#FAF4F6] text-[#6E5666] border-b border-[#E9DDE2]">
                  <tr>
                    <th className="py-3 px-4">Product</th>
                    <th className="py-3 px-4">Dept</th>
                    <th className="py-3 px-4">Price</th>
                    <th className="py-3 px-4">Source</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E9DDE2]/60">
                  {products.map((p) => (
                    <tr key={p.id}>
                      <td className="py-3 px-4 font-medium text-[#3C1F34]">{p.name}</td>
                      <td className="py-3 px-4 capitalize text-[#6E5666]">{p.department}</td>
                      <td className="py-3 px-4 text-[#3C1F34]">{formatINR(p.price)}</td>
                      <td className="py-3 px-4 text-[#6E5666]">{p.source === 'firestore' ? 'Firestore' : 'Bundled'}</td>
                      <td className="py-3 px-4 text-right">
                        {p.source === 'firestore' && (
                          <button
                            type="button"
                            onClick={async () => {
                              await deleteFirestoreProduct(p.id);
                              await refreshCatalog();
                              showToast('Product deleted from Firestore', 'info');
                            }}
                            className="p-1.5 text-[#8E7786] hover:text-[#9C3E3E] cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Media Library & Image Database */}
      {tab === 'media' && (
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 bg-white rounded-2xl border border-[#E9DDE2] overflow-hidden">
            <div className="px-5 py-4 border-b border-[#E9DDE2] flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-2xl text-[#3C1F34]">Product Image Database</h2>
                <p className="text-xs text-[#6E5666]">
                  Main image, multi-angle gallery count, image source, and licensing info for every catalog product.
                </p>
              </div>
              <span className="text-xs font-medium text-[#6E5666] tabular-nums">
                {products.length} products tracked
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left tabular-nums">
                <thead className="bg-[#FAF4F6] text-[#6E5666] border-b border-[#E9DDE2]">
                  <tr>
                    <th className="py-3 px-4">Image</th>
                    <th className="py-3 px-4">Product &amp; ID</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4">Gallery</th>
                    <th className="py-3 px-4">Source / License</th>
                    <th className="py-3 px-4 text-right">Edit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E9DDE2]/60">
                  {products.map((p) => (
                    <tr key={p.id} className={mediaProductId === p.id ? 'bg-[#FAF4F6]/80' : ''}>
                      <td className="py-2.5 px-4">
                        <img
                          src={p.imageUrl}
                          alt={p.name}
                          referrerPolicy="no-referrer"
                          className="w-11 h-14 rounded-lg object-cover object-top border border-[#E9DDE2]"
                        />
                      </td>
                      <td className="py-2.5 px-4">
                        <p className="font-medium text-[#3C1F34]">{p.name}</p>
                        <p className="text-[11px] text-[#8E7786]">{p.id}</p>
                      </td>
                      <td className="py-2.5 px-4 text-[#5A4252]">{p.category}</td>
                      <td className="py-2.5 px-4 text-[#3C1F34]">
                        {(p.gallery?.length || 1)} photo(s)
                      </td>
                      <td className="py-2.5 px-4 max-w-[200px]">
                        <p className="font-medium text-[#3C1F34] truncate">
                          {p.imageSource || 'GLAMORA Internal Studio Preview'}
                        </p>
                        <p className="text-[11px] text-[#8E7786] truncate">
                          {p.imageLicense || 'Replace with licensed photography'}
                        </p>
                      </td>
                      <td className="py-2.5 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => selectMediaProduct(p)}
                          className="px-3 py-1.5 rounded-full border border-[#3C1F34] text-[11px] font-medium text-[#3C1F34] hover:bg-[#3C1F34] hover:text-white transition-colors cursor-pointer"
                        >
                          Edit Media
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <form
            onSubmit={handleSaveMedia}
            className="lg:col-span-4 bg-[#FAF4F6] rounded-2xl p-6 border border-[#E9DDE2] space-y-3 lg:sticky lg:top-24"
          >
            <h2 className="font-display text-2xl text-[#3C1F34]">Update Verified Media</h2>
            {!mediaProductId ? (
              <p className="text-xs text-[#6E5666] leading-relaxed">
                Select any product row from the table to replace its main photograph, add multi-angle gallery URLs (front, back, side, detail, lifestyle), and record licensing metadata in Firestore.
              </p>
            ) : (
              <>
                <p className="text-xs font-medium text-[#3C1F34]">{mediaProductId}</p>
                <div>
                  <label className="text-[11px] font-semibold text-[#5A4252] block mb-1">
                    Main Product Image URL
                  </label>
                  <input
                    type="text"
                    required
                    value={mMainUrl}
                    onChange={(e) => setMMainUrl(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-[#E2D2D8] text-xs"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-[#5A4252] block mb-1">
                    Gallery Image URLs (one per line, max 8)
                  </label>
                  <textarea
                    rows={4}
                    value={mGalleryText}
                    onChange={(e) => setMGalleryText(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-[#E2D2D8] text-xs"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-[#5A4252] block mb-1">
                    Image Source / Studio
                  </label>
                  <input
                    type="text"
                    value={mSource}
                    onChange={(e) => setMSource(e.target.value)}
                    placeholder="e.g. Official Brand Studio Shoot"
                    className="w-full px-3 py-2 rounded-xl bg-white border border-[#E2D2D8] text-xs"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-[#5A4252] block mb-1">
                    Licensing / Rights Notes
                  </label>
                  <textarea
                    rows={2}
                    value={mLicense}
                    onChange={(e) => setMLicense(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-[#E2D2D8] text-xs"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-full bg-[#3C1F34] text-white text-xs font-medium cursor-pointer"
                >
                  Save Media to Firestore
                </button>
              </>
            )}
          </form>
        </div>
      )}

      {/* Orders Manager */}
      {tab === 'orders' && (
        <div className="space-y-4">
          {orders.length === 0 ? (
            <p className="text-sm text-[#6E5666]">No orders yet.</p>
          ) : (
            orders.map((o) => (
              <div key={o.id} className="bg-white rounded-2xl p-5 border border-[#E9DDE2] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1 text-xs">
                  <p className="text-sm font-semibold text-[#3C1F34] tabular-nums">
                    #{o.orderNumber} · {formatINR(o.total)}
                  </p>
                  <p className="text-[#5A4252]">{o.customerName} ({o.customerEmail} · {o.customerPhone})</p>
                  <p className="text-[#6E5666]">{o.itemSummary}</p>
                  <p className="text-[#8E7786]">
                    Payment: {o.paymentMethod.toUpperCase()} ({o.paymentStatus})
                  </p>
                </div>
                <select
                  value={o.status}
                  onChange={async (e) => {
                    const status = e.target.value as OrderStatus;
                    await updateOrderStatus(o.id, status);
                    if (user) {
                      void updateSupabasePurchaseStatus(user, o.id, status);
                    }
                    setOrders((prev) => prev.map((item) => (item.id === o.id ? { ...item, status } : item)));
                    showToast(`Order ${o.orderNumber} marked ${status}`, 'success');
                  }}
                  className="px-3.5 py-2 rounded-full border border-[#E2D2D8] text-xs font-medium text-[#3C1F34] bg-[#FAF4F6]"
                >
                  <option value="placed">Placed</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="shipped">Shipped</option>
                  <option value="delivered">Delivered</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
            ))
          )}
        </div>
      )}

      {/* Coupons */}
      {tab === 'coupons' && (
        <div className="grid lg:grid-cols-12 gap-8">
          <form onSubmit={handleAddCoupon} className="lg:col-span-4 bg-[#FAF4F6] rounded-2xl p-6 border border-[#E9DDE2] space-y-3">
            <h2 className="font-display text-2xl text-[#3C1F34]">Create Coupon</h2>
            <input type="text" required value={cCode} onChange={(e) => setCCode(e.target.value)} placeholder="CODE (e.g. FESTIVE15)" className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#E2D2D8] text-sm uppercase" />
            <input type="text" required value={cTitle} onChange={(e) => setCTitle(e.target.value)} placeholder="Description" className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#E2D2D8] text-sm" />
            <div className="grid grid-cols-3 gap-2">
              <input type="number" required value={cPercent} onChange={(e) => setCPercent(e.target.value)} placeholder="%" className="px-3 py-2 rounded-xl bg-white border border-[#E2D2D8] text-xs" />
              <input type="number" required value={cMax} onChange={(e) => setCMax(e.target.value)} placeholder="Max ₹" className="px-3 py-2 rounded-xl bg-white border border-[#E2D2D8] text-xs" />
              <input type="number" required value={cMin} onChange={(e) => setCMin(e.target.value)} placeholder="Min ₹" className="px-3 py-2 rounded-xl bg-white border border-[#E2D2D8] text-xs" />
            </div>
            <button type="submit" className="w-full py-2.5 rounded-full bg-[#3C1F34] text-white text-xs font-medium cursor-pointer">Save Coupon</button>
          </form>
          <div className="lg:col-span-8 space-y-3">
            {coupons.map((c) => (
              <div key={c.code} className="bg-white rounded-2xl p-4 border border-[#E9DDE2] flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-[#3C1F34]">{c.code} · {c.discountPercent}% off</p>
                  <p className="text-xs text-[#6E5666]">{c.title} (min {formatINR(c.minOrder)}, max {formatINR(c.maxDiscount)})</p>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await deleteCoupon(c.code);
                    await refreshCoupons();
                    showToast(`Removed ${c.code}`, 'info');
                  }}
                  className="p-2 text-[#8E7786] hover:text-[#9C3E3E] cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Banners */}
      {tab === 'banners' && (
        <div className="grid lg:grid-cols-12 gap-8">
          <form onSubmit={handleAddBanner} className="lg:col-span-4 bg-[#FAF4F6] rounded-2xl p-6 border border-[#E9DDE2] space-y-3">
            <h2 className="font-display text-2xl text-[#3C1F34]">Add Banner</h2>
            <input type="text" required value={bTitle} onChange={(e) => setBTitle(e.target.value)} placeholder="Banner Headline" className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#E2D2D8] text-sm" />
            <input type="text" required value={bSub} onChange={(e) => setBSub(e.target.value)} placeholder="Short Subtitle" className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#E2D2D8] text-sm" />
            <input type="text" value={bCode} onChange={(e) => setBCode(e.target.value)} placeholder="Promo Code (optional)" className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#E2D2D8] text-sm uppercase" />
            <button type="submit" className="w-full py-2.5 rounded-full bg-[#3C1F34] text-white text-xs font-medium cursor-pointer">Save Banner</button>
          </form>
          <div className="lg:col-span-8 space-y-3">
            {banners.map((b) => (
              <div key={b.id} className="bg-white rounded-2xl p-4 border border-[#E9DDE2] flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-[#3C1F34]">{b.title}</p>
                  <p className="text-xs text-[#6E5666]">{b.subtitle}{b.code ? ` · Code ${b.code}` : ''}</p>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await deleteBanner(b.id);
                    await refreshBanners();
                    showToast('Banner deleted', 'info');
                  }}
                  className="p-2 text-[#8E7786] hover:text-[#9C3E3E] cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Customers & Newsletter */}
      {tab === 'customers' && (
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl p-6 border border-[#E9DDE2] space-y-3">
            <h2 className="font-display text-2xl text-[#3C1F34]">Registered Customers ({customers.length})</h2>
            <div className="divide-y divide-[#E9DDE2]/60 text-xs">
              {customers.map((c) => (
                <div key={c.uid} className="py-2.5">
                  <p className="font-semibold text-[#3C1F34]">{c.displayName}</p>
                  <p className="text-[#6E5666]">{c.email}{c.stylePreference ? ` · ${c.stylePreference}` : ''}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="bg-white rounded-2xl p-6 border border-[#E9DDE2] space-y-3">
            <h2 className="font-display text-2xl text-[#3C1F34]">Newsletter Subscribers ({subscribers.length})</h2>
            <div className="divide-y divide-[#E9DDE2]/60 text-xs">
              {subscribers.length === 0 ? (
                <p className="text-[#6E5666] py-2">No newsletter signups yet.</p>
              ) : (
                subscribers.map((s) => (
                  <div key={s.id} className="py-2.5 text-[#3C1F34]">{s.email}</div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Reviews Moderation */}
      {tab === 'reviews' && (
        <div className="space-y-3">
          {reviews.length === 0 ? (
            <p className="text-sm text-[#6E5666]">No customer reviews submitted yet.</p>
          ) : (
            reviews.map((r) => (
              <div key={r.id} className="bg-white rounded-2xl p-5 border border-[#E9DDE2] flex justify-between gap-4">
                <div className="text-xs space-y-1">
                  <p className="font-semibold text-[#3C1F34]">{r.title} · {r.rating}/5</p>
                  <p className="text-[#5A4252]">{r.comment}</p>
                  <p className="text-[#8E7786]">By {r.authorName} · Product {r.productId}</p>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await deleteReview(r.id);
                    setReviews((prev) => prev.filter((item) => item.id !== r.id));
                    showToast('Review deleted', 'info');
                  }}
                  className="p-2 text-[#8E7786] hover:text-[#9C3E3E] cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};
