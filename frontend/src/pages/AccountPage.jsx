import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, MapPin, Package, Heart, LogOut, Trash2, ShieldCheck } from 'lucide-react';
import SEOHead from '../components/common/SEOHead';
import ProductCard from '../components/common/ProductCard';
import { useAuth } from '../context/AuthContext';
import { useWishlist } from '../context/WishlistContext';
import { useToast } from '../context/ToastContext';
import { authAPI, orderAPI } from '../api/services';
import { formatPrice } from '../utils/formatters';

export default function AccountPage() {
  const navigate = useNavigate();
  const { user, isAuthenticated, isAdmin, logout, updateUserState, refreshProfile } = useAuth();
  const { wishlistItems } = useWishlist();
  const { showToast } = useToast();

  const [tab, setTab] = useState('orders'); // orders | profile | addresses | wishlist
  const [orders, setOrders] = useState([]);
  const [profileForm, setProfileForm] = useState({ name: '', email: '', phone: '' });
  const [addrForm, setAddrForm] = useState({
    label: 'Home',
    fullName: '',
    phone: '',
    addressLine: '',
    city: '',
    state: '',
    country: 'India',
    pincode: '',
  });

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/auth');
      return;
    }
    setProfileForm({
      name: user?.name || '',
      email: user?.email || '',
      phone: user?.phone || '',
    });
    orderAPI.getMyOrders().then((res) => setOrders(res.orders || [])).catch(() => {});
  }, [isAuthenticated, user, navigate]);

  if (!user) return null;

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    try {
      const res = await authAPI.updateProfile(profileForm);
      updateUserState(res.user);
      showToast(res.message);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    try {
      await authAPI.addAddress(addrForm);
      await refreshProfile();
      setAddrForm({
        label: 'Home',
        fullName: '',
        phone: '',
        addressLine: '',
        city: '',
        state: '',
        country: 'India',
        pincode: '',
      });
      showToast('Delivery address saved.');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteAddress = async (id) => {
    try {
      await authAPI.deleteAddress(id);
      await refreshProfile();
      showToast('Address removed.');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleCancelOrder = async (orderId) => {
    try {
      await orderAPI.cancel(orderId, 'Cancelled by customer from account');
      const res = await orderAPI.getMyOrders();
      setOrders(res.orders || []);
      showToast(`Order ${orderId} cancelled.`);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleLogout = () => {
    logout();
    showToast('Signed out.');
    navigate('/');
  };

  return (
    <div className="abixo-container py-10 sm:py-16">
      <SEOHead title="My Account" />

      <div className="border-b border-[#BFC0C0]/40 pb-6 mb-10 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10px] uppercase tracking-[0.26em] text-[#242424]/70 font-semibold">
            ABIXO Member
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold uppercase tracking-tight mt-1">
            Hello, {user.name}
          </h1>
        </div>

        <div className="flex items-center gap-3">
          {isAdmin && (
            <Link to="/admin" className="abixo-btn-primary gap-2">
              <ShieldCheck className="w-4 h-4" /> Open Admin Dashboard
            </Link>
          )}
          <button onClick={handleLogout} className="abixo-btn-secondary gap-2">
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 mb-8 border-b border-[#F5F4F0] pb-4">
        {[
          { id: 'orders', label: 'Order History', icon: Package },
          { id: 'profile', label: 'Personal Details', icon: User },
          { id: 'addresses', label: 'Saved Addresses', icon: MapPin },
          { id: 'wishlist', label: `Wishlist (${wishlistItems.length})`, icon: Heart },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] border transition-colors ${
                tab === t.id
                  ? 'bg-[#090909] text-white border-[#090909]'
                  : 'border-[#BFC0C0] text-[#090909] hover:border-[#090909]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" /> {t.label}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      {tab === 'orders' && (
        <div className="space-y-4">
          {orders.length === 0 ? (
            <div className="border border-[#BFC0C0]/40 p-12 text-center bg-[#F5F4F0]/40">
              <p className="text-sm uppercase tracking-wider font-semibold">No orders placed yet</p>
              <Link to="/shop" className="abixo-btn-primary mt-5">
                Start Shopping
              </Link>
            </div>
          ) : (
            orders.map((order) => (
              <div key={order._id} className="border border-[#BFC0C0]/60 p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#F5F4F0] pb-4">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider">{order.orderId}</p>
                    <p className="text-[11px] text-[#242424]/70 mt-0.5">
                      {new Date(order.createdAt).toLocaleDateString()} · {order.paymentMethod} (
                      {order.paymentStatus})
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="bg-[#090909] text-white px-3 py-1 text-[10px] font-semibold uppercase tracking-widest">
                      {order.orderStatus}
                    </span>
                    <Link
                      to={`/track-order?id=${order.orderId}`}
                      className="text-xs font-semibold uppercase tracking-wider underline"
                    >
                      Track
                    </Link>
                    {['Order Placed', 'Order Confirmed', 'Processing'].includes(order.orderStatus) && (
                      <button
                        onClick={() => handleCancelOrder(order.orderId)}
                        className="text-xs text-red-600 uppercase tracking-wider underline"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-4 text-xs">
                  <p className="text-[#242424]">
                    {order.items.map((i) => `${i.name} (${i.size} × ${i.quantity})`).join(', ')}
                  </p>
                  <p className="font-bold text-sm">{formatPrice(order.totalAmount)}</p>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'profile' && (
        <form onSubmit={handleSaveProfile} className="max-w-lg space-y-4 border border-[#BFC0C0]/50 p-7">
          <h2 className="font-heading text-lg font-bold uppercase">Edit Personal Details</h2>
          <input
            type="text"
            required
            placeholder="Full Name"
            value={profileForm.name}
            onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
            className="abixo-input"
          />
          <input
            type="email"
            required
            placeholder="Email"
            value={profileForm.email}
            onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
            className="abixo-input"
          />
          <input
            type="tel"
            placeholder="Mobile Number"
            value={profileForm.phone}
            onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
            className="abixo-input"
          />
          <button type="submit" className="abixo-btn-primary">
            Save Changes
          </button>
        </form>
      )}

      {tab === 'addresses' && (
        <div className="grid lg:grid-cols-12 gap-8">
          <div className="lg:col-span-6 space-y-4">
            <h2 className="font-heading text-lg font-bold uppercase">Saved Delivery Addresses</h2>
            {(!user.addresses || user.addresses.length === 0) && (
              <p className="text-xs text-[#242424]/70">No saved addresses yet.</p>
            )}
            {(user.addresses || []).map((addr) => (
              <div
                key={addr._id}
                className="border border-[#BFC0C0]/60 p-5 flex items-start justify-between gap-4"
              >
                <div className="text-xs space-y-1">
                  <p className="font-bold uppercase tracking-wider">
                    {addr.label} {addr.isDefault && '· Default'}
                  </p>
                  <p className="font-medium">{addr.fullName} · {addr.phone}</p>
                  <p className="text-[#242424]/80">
                    {addr.addressLine}, {addr.city}, {addr.state}, {addr.country} — {addr.pincode}
                  </p>
                </div>
                <button
                  onClick={() => handleDeleteAddress(addr._id)}
                  className="text-[#242424]/60 hover:text-red-600"
                  aria-label="Delete address"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          <form onSubmit={handleAddAddress} className="lg:col-span-6 border border-[#BFC0C0]/60 p-6 space-y-3">
            <h2 className="font-heading text-lg font-bold uppercase">Add New Address</h2>
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                placeholder="Label (Home / Studio)"
                value={addrForm.label}
                onChange={(e) => setAddrForm({ ...addrForm, label: e.target.value })}
                className="abixo-input"
              />
              <input
                type="text"
                required
                placeholder="Recipient Name *"
                value={addrForm.fullName}
                onChange={(e) => setAddrForm({ ...addrForm, fullName: e.target.value })}
                className="abixo-input"
              />
            </div>
            <input
              type="tel"
              required
              placeholder="Phone *"
              value={addrForm.phone}
              onChange={(e) => setAddrForm({ ...addrForm, phone: e.target.value })}
              className="abixo-input"
            />
            <input
              type="text"
              required
              placeholder="Street Address *"
              value={addrForm.addressLine}
              onChange={(e) => setAddrForm({ ...addrForm, addressLine: e.target.value })}
              className="abixo-input"
            />
            <div className="grid grid-cols-3 gap-3">
              <input
                type="text"
                required
                placeholder="City *"
                value={addrForm.city}
                onChange={(e) => setAddrForm({ ...addrForm, city: e.target.value })}
                className="abixo-input"
              />
              <input
                type="text"
                required
                placeholder="State *"
                value={addrForm.state}
                onChange={(e) => setAddrForm({ ...addrForm, state: e.target.value })}
                className="abixo-input"
              />
              <input
                type="text"
                required
                placeholder="Pincode *"
                value={addrForm.pincode}
                onChange={(e) => setAddrForm({ ...addrForm, pincode: e.target.value })}
                className="abixo-input"
              />
            </div>
            <button type="submit" className="abixo-btn-primary">
              Save Address
            </button>
          </form>
        </div>
      )}

      {tab === 'wishlist' && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
          {wishlistItems.length === 0 ? (
            <p className="col-span-full text-sm text-[#242424]/70">Your wishlist is empty.</p>
          ) : (
            wishlistItems.map((prod) => <ProductCard key={prod._id} product={prod} />)
          )}
        </div>
      )}
    </div>
  );
}
