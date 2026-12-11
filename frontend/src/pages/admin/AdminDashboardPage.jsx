import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  Megaphone,
  Plus,
  Trash2,
  Edit3,
  Upload,
  X,
  ArrowLeft,
  MessageSquare,
} from 'lucide-react';
import SEOHead from '../../components/common/SEOHead';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { adminAPI, productAPI } from '../../api/services';
import {
  ALL_CATEGORIES,
  COLLECTIONS_LIST,
  SIZES_LIST,
  ORDER_STEPS,
} from '../../utils/constants';
import { formatPrice, resolveImageUrl } from '../../utils/formatters';

const EMPTY_PRODUCT = {
  name: '',
  gender: 'men',
  category: 'Oversized T-Shirts',
  collections: ['New Arrivals'],
  originalPrice: 2499,
  sellingPrice: 1899,
  description: '',
  sizes: ['S', 'M', 'L', 'XL'],
  colors: [{ name: 'Obsidian Black', hex: '#090909' }],
  images: [{ url: '/images/prod-men-oversized-tee.png', alt: 'ABIXO Garment' }],
  defaultStock: 15,
  isNewArrival: true,
  isBestSeller: false,
  isTrending: false,
  isLimitedEdition: false,
};

export default function AdminDashboardPage() {
  const navigate = useNavigate();
  const { isAuthenticated, isAdmin, loading: authLoading } = useAuth();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState('overview');
  const [analytics, setAnalytics] = useState(null);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [banners, setBanners] = useState([]);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);

  // Product modal state
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProductId, setEditingProductId] = useState(null);
  const [productForm, setProductForm] = useState(EMPTY_PRODUCT);
  const [uploadingImage, setUploadingImage] = useState(false);

  // Coupon & Banner forms
  const [couponForm, setCouponForm] = useState({
    code: '',
    description: '',
    discountType: 'percentage',
    discountValue: 15,
    minOrderAmount: 999,
    expiresAt: new Date(Date.now() + 90 * 86400000).toISOString().slice(0, 10),
  });
  const [bannerForm, setBannerForm] = useState({
    title: '',
    subtitle: '',
    tagline: 'ABIXO DROP',
    image: '/images/hero-1.png',
    ctaText: 'SHOP NOW',
    ctaLink: '/shop',
    placement: 'hero',
  });

  const loadAllAdminData = useCallback(async () => {
    setLoading(true);
    try {
      const [ana, prods, ords, custs, coups, bans, msgs] = await Promise.all([
        adminAPI.getAnalytics(),
        productAPI.getAll({ limit: 48 }),
        adminAPI.getOrders(),
        adminAPI.getCustomers(),
        adminAPI.getCoupons(),
        adminAPI.getBanners(),
        adminAPI.getMessages(),
      ]);
      setAnalytics(ana);
      setProducts(prods.products || []);
      setOrders(ords.orders || []);
      setCustomers(custs.customers || []);
      setCoupons(coups.coupons || []);
      setBanners(bans.banners || []);
      setMessages(msgs.messages || []);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    if (!authLoading) {
      if (!isAuthenticated || !isAdmin) {
        return;
      }
      loadAllAdminData();
    }
  }, [authLoading, isAuthenticated, isAdmin, loadAllAdminData]);

  if (!authLoading && (!isAuthenticated || !isAdmin)) {
    return (
      <div className="abixo-container py-24 max-w-lg text-center">
        <SEOHead title="Admin Access Restricted" />
        <div className="border border-[#090909] p-10 space-y-4">
          <h1 className="font-display text-2xl font-extrabold uppercase">Admin Authorization Required</h1>
          <p className="text-xs text-[#242424]/80">
            Please sign in with an authorized ABIXO administrator account to manage catalog,
            orders, and analytics.
          </p>
          <button onClick={() => navigate('/auth')} className="abixo-btn-primary">
            Sign In as Admin
          </button>
        </div>
      </div>
    );
  }

  const openCreateProduct = () => {
    setEditingProductId(null);
    setProductForm(EMPTY_PRODUCT);
    setProductModalOpen(true);
  };

  const openEditProduct = (p) => {
    setEditingProductId(p._id);
    setProductForm({
      name: p.name,
      gender: p.gender,
      category: p.category,
      collections: p.collections || [],
      originalPrice: p.originalPrice,
      sellingPrice: p.sellingPrice,
      description: p.description,
      sizes: p.sizes || ['S', 'M', 'L', 'XL'],
      colors: p.colors || [{ name: 'Obsidian Black', hex: '#090909' }],
      images: p.images || [{ url: '/images/prod-men-oversized-tee.png', alt: p.name }],
      defaultStock: 15,
      isNewArrival: p.isNewArrival,
      isBestSeller: p.isBestSeller,
      isTrending: p.isTrending,
      isLimitedEdition: p.isLimitedEdition,
    });
    setProductModalOpen(true);
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    try {
      const res = await adminAPI.uploadImage(file);
      setProductForm((prev) => ({
        ...prev,
        images: [{ url: res.url, alt: prev.name || 'ABIXO Product' }, ...(prev.images || []).slice(1)],
      }));
      showToast(`Image uploaded (${res.provider})`);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    try {
      if (editingProductId) {
        await adminAPI.updateProduct(editingProductId, productForm);
        showToast('Product updated.');
      } else {
        await adminAPI.createProduct(productForm);
        showToast('Product added to ABIXO catalog.');
      }
      setProductModalOpen(false);
      loadAllAdminData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteProduct = async (id) => {
    try {
      await adminAPI.deleteProduct(id);
      showToast('Product deleted.');
      loadAllAdminData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleUpdateOrder = async (orderId, payload) => {
    try {
      await adminAPI.updateOrder(orderId, payload);
      showToast('Order updated.');
      loadAllAdminData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleToggleCustomer = async (id) => {
    try {
      await adminAPI.toggleCustomer(id);
      showToast('Customer account status updated.');
      loadAllAdminData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleCreateCoupon = async (e) => {
    e.preventDefault();
    try {
      await adminAPI.createCoupon(couponForm);
      showToast('Coupon created.');
      setCouponForm({ ...couponForm, code: '', description: '' });
      loadAllAdminData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleCreateBanner = async (e) => {
    e.preventDefault();
    try {
      await adminAPI.createBanner(bannerForm);
      showToast('Homepage banner added.');
      setBannerForm({ ...bannerForm, title: '', subtitle: '' });
      loadAllAdminData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const overview = analytics?.overview || {};
  const maxDailyRev = Math.max(1, ...(analytics?.dailySales || []).map((d) => d.revenue));
  const maxMonthlyRev = Math.max(1, ...(analytics?.monthlySales || []).map((m) => m.revenue));

  return (
    <div className="min-h-screen bg-[#F5F4F0]/50">
      <SEOHead title="Admin Dashboard" />

      {/* Top Bar */}
      <div className="bg-[#090909] text-white border-b border-[#242424]">
        <div className="abixo-container py-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-[10px] uppercase tracking-[0.26em] text-[#BFC0C0]">
              ABIXO Control Center
            </p>
            <h1 className="font-display text-2xl font-extrabold uppercase tracking-tight">
              Admin Dashboard
            </h1>
          </div>
          <Link to="/" className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] border border-white/30 px-4 py-2 hover:bg-white hover:text-[#090909] transition-colors">
            <ArrowLeft className="w-3.5 h-3.5" /> Return to Storefront
          </Link>
        </div>
      </div>

      <div className="abixo-container py-8 grid lg:grid-cols-12 gap-8">
        {/* Sidebar Navigation */}
        <aside className="lg:col-span-3 space-y-2">
          {[
            { id: 'overview', label: 'Overview & Analytics', icon: LayoutDashboard },
            { id: 'products', label: `Products (${products.length})`, icon: Package },
            { id: 'orders', label: `Orders (${orders.length})`, icon: ShoppingCart },
            { id: 'customers', label: `Customers (${customers.length})`, icon: Users },
            { id: 'marketing', label: 'Coupons & Banners', icon: Megaphone },
            { id: 'messages', label: `Inbox (${messages.length})`, icon: MessageSquare },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] border transition-colors ${
                  activeTab === item.id
                    ? 'bg-[#090909] text-white border-[#090909]'
                    : 'bg-white text-[#090909] border-[#BFC0C0]/50 hover:border-[#090909]'
                }`}
              >
                <Icon className="w-4 h-4" /> {item.label}
              </button>
            );
          })}
        </aside>

        {/* Main Workspace */}
        <main className="lg:col-span-9">
          {loading ? (
            <div className="bg-white border border-[#BFC0C0]/40 p-12 text-center text-xs uppercase tracking-widest">
              Loading ABIXO telemetry...
            </div>
          ) : (
            <>
              {/* OVERVIEW */}
              {activeTab === 'overview' && (
                <div className="space-y-8">
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {[
                      { label: 'Total Revenue', val: formatPrice(overview.totalRevenue) },
                      { label: 'Total Orders', val: overview.totalOrders || 0 },
                      { label: 'Total Customers', val: overview.totalCustomers || 0 },
                      { label: 'Total Products', val: overview.totalProducts || 0 },
                      { label: 'Pending Orders', val: overview.pendingOrders || 0 },
                      { label: 'Completed Orders', val: overview.completedOrders || 0 },
                    ].map((card) => (
                      <div key={card.label} className="bg-white border border-[#BFC0C0]/50 p-5">
                        <p className="text-[10px] uppercase tracking-[0.2em] text-[#242424]/70 font-semibold">
                          {card.label}
                        </p>
                        <p className="font-display text-2xl sm:text-3xl font-extrabold mt-2">
                          {card.val}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* Sales Charts */}
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="bg-white border border-[#BFC0C0]/50 p-6">
                      <h2 className="text-xs font-bold uppercase tracking-[0.2em] mb-6">
                        Daily Revenue (Last 7 Days)
                      </h2>
                      <div className="h-44 flex items-end gap-2">
                        {(analytics?.dailySales || []).map((d) => (
                          <div key={d.date} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                            <span className="text-[9px] font-semibold">
                              {d.revenue > 0 ? `₹${Math.round(d.revenue / 1000)}k` : ''}
                            </span>
                            <div
                              className="w-full bg-[#090909] transition-all"
                              style={{
                                height: `${Math.max(6, (d.revenue / maxDailyRev) * 100)}%`,
                              }}
                            />
                            <span className="text-[10px] uppercase text-[#242424]/70">{d.label}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="bg-white border border-[#BFC0C0]/50 p-6">
                      <h2 className="text-xs font-bold uppercase tracking-[0.2em] mb-6">
                        Monthly Revenue (6 Months)
                      </h2>
                      <div className="h-44 flex items-end gap-3">
                        {(analytics?.monthlySales || []).map((m) => (
                          <div key={m.month} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                            <span className="text-[9px] font-semibold">
                              {m.revenue > 0 ? `₹${Math.round(m.revenue / 1000)}k` : ''}
                            </span>
                            <div
                              className="w-full bg-[#242424] transition-all"
                              style={{
                                height: `${Math.max(6, (m.revenue / maxMonthlyRev) * 100)}%`,
                              }}
                            />
                            <span className="text-[10px] uppercase text-[#242424]/70">{m.month}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Best Selling */}
                  <div className="bg-white border border-[#BFC0C0]/50 p-6">
                    <h2 className="text-xs font-bold uppercase tracking-[0.2em] mb-4">
                      Best-Selling Pieces
                    </h2>
                    <div className="divide-y divide-[#F5F4F0]">
                      {(analytics?.bestSellingProducts || []).map((p) => (
                        <div key={p._id} className="py-3 flex items-center justify-between text-xs">
                          <div className="flex items-center gap-3">
                            <img
                              src={resolveImageUrl(p.images?.[0]?.url)}
                              alt={p.name}
                              className="w-10 h-12 object-cover bg-[#F5F4F0]"
                            />
                            <div>
                              <p className="font-semibold uppercase">{p.name}</p>
                              <p className="text-[#242424]/65">{p.category}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="font-bold">{formatPrice(p.sellingPrice)}</p>
                            <p className="text-[#242424]/65">Stock: {p.totalStock}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* PRODUCTS */}
              {activeTab === 'products' && (
                <div className="bg-white border border-[#BFC0C0]/50 p-6 space-y-6">
                  <div className="flex items-center justify-between">
                    <h2 className="font-heading text-lg font-bold uppercase">
                      Product Catalog ({products.length})
                    </h2>
                    <button onClick={openCreateProduct} className="abixo-btn-primary gap-1.5">
                      <Plus className="w-4 h-4" /> Add Product
                    </button>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left">
                      <thead>
                        <tr className="border-b border-[#090909] uppercase tracking-wider">
                          <th className="py-3">Product</th>
                          <th className="py-3">Category</th>
                          <th className="py-3">Price</th>
                          <th className="py-3">Stock</th>
                          <th className="py-3 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#F5F4F0]">
                        {products.map((p) => (
                          <tr key={p._id}>
                            <td className="py-3 pr-4">
                              <div className="flex items-center gap-3">
                                <img
                                  src={resolveImageUrl(p.images?.[0]?.url)}
                                  alt={p.name}
                                  className="w-10 h-12 object-cover bg-[#F5F4F0]"
                                />
                                <div>
                                  <p className="font-semibold">{p.name}</p>
                                  <p className="text-[10px] uppercase text-[#242424]/60">{p.gender}</p>
                                </div>
                              </div>
                            </td>
                            <td className="py-3 pr-4">{p.category}</td>
                            <td className="py-3 pr-4 font-semibold">{formatPrice(p.sellingPrice)}</td>
                            <td className="py-3 pr-4">{p.totalStock}</td>
                            <td className="py-3 text-right space-x-2">
                              <button
                                onClick={() => openEditProduct(p)}
                                className="p-1.5 border border-[#BFC0C0] hover:border-[#090909]"
                                aria-label="Edit product"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleDeleteProduct(p._id)}
                                className="p-1.5 border border-[#BFC0C0] hover:border-red-600 hover:text-red-600"
                                aria-label="Delete product"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* ORDERS */}
              {activeTab === 'orders' && (
                <div className="bg-white border border-[#BFC0C0]/50 p-6 space-y-5">
                  <h2 className="font-heading text-lg font-bold uppercase">Order Management</h2>
                  <div className="space-y-4">
                    {orders.map((order) => (
                      <div key={order._id} className="border border-[#BFC0C0]/60 p-5 space-y-3 text-xs">
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F5F4F0] pb-3">
                          <div>
                            <span className="font-bold text-sm">{order.orderId}</span>
                            <span className="text-[#242424]/70 ml-3">
                              {order.customerInfo.fullName} ({order.customerInfo.email})
                            </span>
                          </div>
                          <span className="font-bold text-sm">{formatPrice(order.totalAmount)}</span>
                        </div>

                        <p className="text-[#242424]/80">
                          {order.items.map((i) => `${i.name} [${i.color}/${i.size}] ×${i.quantity}`).join(' · ')}
                        </p>

                        <div className="flex flex-wrap items-center gap-3 pt-2">
                          <label className="text-[10px] uppercase font-semibold">Fulfillment:</label>
                          <select
                            value={order.orderStatus}
                            onChange={(e) =>
                              handleUpdateOrder(order._id, { orderStatus: e.target.value })
                            }
                            className="border border-[#090909] px-3 py-1.5 text-xs bg-white"
                          >
                            {[...ORDER_STEPS, 'Cancelled', 'Refunded'].map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>

                          <label className="text-[10px] uppercase font-semibold ml-2">Payment:</label>
                          <select
                            value={order.paymentStatus}
                            onChange={(e) =>
                              handleUpdateOrder(order._id, { paymentStatus: e.target.value })
                            }
                            className="border border-[#BFC0C0] px-3 py-1.5 text-xs bg-white"
                          >
                            {['Pending', 'Paid', 'Failed', 'Refunded'].map((ps) => (
                              <option key={ps} value={ps}>
                                {ps}
                              </option>
                            ))}
                          </select>

                          <label className="text-[10px] uppercase font-semibold ml-2">Refund:</label>
                          <select
                            value={order.refundStatus || 'None'}
                            onChange={(e) =>
                              handleUpdateOrder(order._id, { refundStatus: e.target.value })
                            }
                            className="border border-[#BFC0C0] px-3 py-1.5 text-xs bg-white"
                          >
                            {['None', 'Requested', 'Processed'].map((rs) => (
                              <option key={rs} value={rs}>
                                {rs}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* CUSTOMERS */}
              {activeTab === 'customers' && (
                <div className="bg-white border border-[#BFC0C0]/50 p-6 space-y-5">
                  <h2 className="font-heading text-lg font-bold uppercase">Customer Directory</h2>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left">
                      <thead>
                        <tr className="border-b border-[#090909] uppercase tracking-wider">
                          <th className="py-3">Customer</th>
                          <th className="py-3">Orders</th>
                          <th className="py-3">Total Spent</th>
                          <th className="py-3">Status</th>
                          <th className="py-3 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#F5F4F0]">
                        {customers.map((c) => (
                          <tr key={c._id}>
                            <td className="py-3">
                              <p className="font-semibold">{c.name}</p>
                              <p className="text-[#242424]/70">{c.email}</p>
                            </td>
                            <td className="py-3">{c.orderCount}</td>
                            <td className="py-3 font-semibold">{formatPrice(c.totalSpent)}</td>
                            <td className="py-3">
                              <span
                                className={`px-2 py-0.5 text-[10px] uppercase font-semibold ${
                                  c.isActive ? 'bg-[#090909] text-white' : 'bg-red-100 text-red-700'
                                }`}
                              >
                                {c.isActive ? 'Active' : 'Suspended'}
                              </span>
                            </td>
                            <td className="py-3 text-right">
                              <button
                                onClick={() => handleToggleCustomer(c._id)}
                                className="underline text-xs uppercase tracking-wider"
                              >
                                {c.isActive ? 'Suspend' : 'Activate'}
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* MARKETING: COUPONS & BANNERS */}
              {activeTab === 'marketing' && (
                <div className="space-y-8">
                  <div className="bg-white border border-[#BFC0C0]/50 p-6 space-y-5">
                    <h2 className="font-heading text-lg font-bold uppercase">Discount Coupons</h2>
                    <form onSubmit={handleCreateCoupon} className="grid sm:grid-cols-4 gap-3">
                      <input
                        type="text"
                        required
                        placeholder="CODE (e.g. DROP25)"
                        value={couponForm.code}
                        onChange={(e) => setCouponForm({ ...couponForm, code: e.target.value.toUpperCase() })}
                        className="abixo-input uppercase"
                      />
                      <input
                        type="text"
                        required
                        placeholder="Description"
                        value={couponForm.description}
                        onChange={(e) => setCouponForm({ ...couponForm, description: e.target.value })}
                        className="abixo-input"
                      />
                      <input
                        type="number"
                        required
                        placeholder="Value (% or ₹)"
                        value={couponForm.discountValue}
                        onChange={(e) => setCouponForm({ ...couponForm, discountValue: Number(e.target.value) })}
                        className="abixo-input"
                      />
                      <button type="submit" className="abixo-btn-primary">
                        Create Coupon
                      </button>
                    </form>
                    <div className="divide-y divide-[#F5F4F0]">
                      {coupons.map((cp) => (
                        <div key={cp._id} className="py-3 flex items-center justify-between text-xs">
                          <div>
                            <span className="font-bold tracking-widest">{cp.code}</span>
                            <span className="text-[#242424]/75 ml-3">{cp.description}</span>
                          </div>
                          <button
                            onClick={() => adminAPI.deleteCoupon(cp._id).then(loadAllAdminData)}
                            className="text-red-600 underline"
                          >
                            Delete
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-white border border-[#BFC0C0]/50 p-6 space-y-5">
                    <h2 className="font-heading text-lg font-bold uppercase">Homepage Hero Banners</h2>
                    <form onSubmit={handleCreateBanner} className="grid sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        required
                        placeholder="Headline *"
                        value={bannerForm.title}
                        onChange={(e) => setBannerForm({ ...bannerForm, title: e.target.value })}
                        className="abixo-input"
                      />
                      <input
                        type="text"
                        placeholder="Subtitle"
                        value={bannerForm.subtitle}
                        onChange={(e) => setBannerForm({ ...bannerForm, subtitle: e.target.value })}
                        className="abixo-input"
                      />
                      <input
                        type="text"
                        required
                        placeholder="Image URL (e.g. /images/hero-1.png)"
                        value={bannerForm.image}
                        onChange={(e) => setBannerForm({ ...bannerForm, image: e.target.value })}
                        className="abixo-input"
                      />
                      <button type="submit" className="abixo-btn-primary">
                        Add Banner
                      </button>
                    </form>
                    <div className="space-y-3">
                      {banners.map((b) => (
                        <div key={b._id} className="border border-[#F5F4F0] p-3 flex items-center justify-between text-xs">
                          <div className="flex items-center gap-3">
                            <img src={b.image} alt={b.title} className="w-16 h-10 object-cover bg-[#F5F4F0]" />
                            <div>
                              <p className="font-bold">{b.title}</p>
                              <p className="text-[#242424]/70">{b.subtitle}</p>
                            </div>
                          </div>
                          <button
                            onClick={() => adminAPI.deleteBanner(b._id).then(loadAllAdminData)}
                            className="text-red-600 underline"
                          >
                            Remove
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* CONTACT MESSAGES */}
              {activeTab === 'messages' && (
                <div className="bg-white border border-[#BFC0C0]/50 p-6 space-y-4">
                  <h2 className="font-heading text-lg font-bold uppercase">Customer Support Tickets</h2>
                  {messages.length === 0 ? (
                    <p className="text-xs text-[#242424]/70">No messages received yet.</p>
                  ) : (
                    messages.map((m) => (
                      <div key={m._id} className="border border-[#BFC0C0]/50 p-4 text-xs space-y-2">
                        <div className="flex justify-between">
                          <span className="font-bold">{m.subject} — {m.name} ({m.email})</span>
                          <span className="uppercase font-semibold">{m.status}</span>
                        </div>
                        <p className="text-[#242424]">{m.message}</p>
                        {m.status !== 'Resolved' && (
                          <button
                            onClick={() => adminAPI.resolveMessage(m._id, 'Resolved').then(loadAllAdminData)}
                            className="underline font-semibold"
                          >
                            Mark Resolved
                          </button>
                        )}
                      </div>
                    ))
                  )}
                </div>
              )}
            </>
          )}
        </main>
      </div>

      {/* Add / Edit Product Modal */}
      {productModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/65 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white max-w-2xl w-full p-6 sm:p-8 relative my-8">
            <button
              onClick={() => setProductModalOpen(false)}
              className="absolute top-5 right-5"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
            <h2 className="font-heading text-xl font-bold uppercase mb-5">
              {editingProductId ? 'Edit Product' : 'Add New ABIXO Product'}
            </h2>

            <form onSubmit={handleSaveProduct} className="space-y-4 text-xs">
              <div className="grid sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  placeholder="Product Name *"
                  value={productForm.name}
                  onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                  className="abixo-input"
                />
                <select
                  value={productForm.gender}
                  onChange={(e) => setProductForm({ ...productForm, gender: e.target.value })}
                  className="abixo-input"
                >
                  <option value="men">Men</option>
                  <option value="unisex">Accessories / One Size</option>
                </select>
              </div>

              <div className="grid sm:grid-cols-3 gap-3">
                <select
                  value={productForm.category}
                  onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}
                  className="abixo-input"
                >
                  {ALL_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  required
                  placeholder="Original Price (₹)"
                  value={productForm.originalPrice}
                  onChange={(e) => setProductForm({ ...productForm, originalPrice: Number(e.target.value) })}
                  className="abixo-input"
                />
                <input
                  type="number"
                  required
                  placeholder="Selling Price (₹)"
                  value={productForm.sellingPrice}
                  onChange={(e) => setProductForm({ ...productForm, sellingPrice: Number(e.target.value) })}
                  className="abixo-input"
                />
              </div>

              <textarea
                rows={3}
                required
                placeholder="Product Description *"
                value={productForm.description}
                onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                className="abixo-input"
              />

              {/* Image Upload / URL */}
              <div className="border border-[#BFC0C0]/50 p-3 space-y-2">
                <p className="font-semibold uppercase tracking-wider">Product Image</p>
                <div className="flex flex-wrap items-center gap-3">
                  <input
                    type="text"
                    placeholder="Image URL"
                    value={productForm.images?.[0]?.url || ''}
                    onChange={(e) =>
                      setProductForm({
                        ...productForm,
                        images: [{ url: e.target.value, alt: productForm.name }],
                      })
                    }
                    className="flex-1 abixo-input"
                  />
                  <label className="abixo-btn-secondary cursor-pointer gap-1.5 py-2.5 px-4">
                    <Upload className="w-3.5 h-3.5" />
                    {uploadingImage ? 'Uploading...' : 'Upload File'}
                    <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                  </label>
                </div>
              </div>

              {/* Sizes */}
              <div>
                <p className="font-semibold uppercase tracking-wider mb-1.5">Available Sizes</p>
                <div className="flex flex-wrap gap-2">
                  {SIZES_LIST.map((sz) => {
                    const active = productForm.sizes.includes(sz);
                    return (
                      <button
                        key={sz}
                        type="button"
                        onClick={() =>
                          setProductForm((prev) => ({
                            ...prev,
                            sizes: active ? prev.sizes.filter((s) => s !== sz) : [...prev.sizes, sz],
                          }))
                        }
                        className={`px-3 py-1.5 border font-semibold ${
                          active ? 'bg-[#090909] text-white border-[#090909]' : 'border-[#BFC0C0]'
                        }`}
                      >
                        {sz}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Collections */}
              <div>
                <p className="font-semibold uppercase tracking-wider mb-1.5">Collections</p>
                <div className="flex flex-wrap gap-2">
                  {COLLECTIONS_LIST.map((col) => {
                    const active = productForm.collections.includes(col);
                    return (
                      <button
                        key={col}
                        type="button"
                        onClick={() =>
                          setProductForm((prev) => ({
                            ...prev,
                            collections: active
                              ? prev.collections.filter((c) => c !== col)
                              : [...prev.collections, col],
                          }))
                        }
                        className={`px-3 py-1.5 border ${
                          active ? 'bg-[#090909] text-white border-[#090909]' : 'border-[#BFC0C0]'
                        }`}
                      >
                        {col}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap gap-4 pt-1">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={productForm.isNewArrival}
                    onChange={(e) => setProductForm({ ...productForm, isNewArrival: e.target.checked })}
                  />
                  New Arrival
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={productForm.isBestSeller}
                    onChange={(e) => setProductForm({ ...productForm, isBestSeller: e.target.checked })}
                  />
                  Best Seller
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={productForm.isLimitedEdition}
                    onChange={(e) =>
                      setProductForm({ ...productForm, isLimitedEdition: e.target.checked })
                    }
                  />
                  Limited Edition
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-[#F5F4F0]">
                <button type="button" onClick={() => setProductModalOpen(false)} className="abixo-btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="abixo-btn-primary">
                  {editingProductId ? 'Save Changes' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
