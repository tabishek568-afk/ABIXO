import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ShieldCheck, CreditCard, Smartphone, Truck, Lock, AlertTriangle } from 'lucide-react';
import SEOHead from '../components/common/SEOHead';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { orderAPI, paymentAPI } from '../api/services';
import { formatPrice, resolveImageUrl } from '../utils/formatters';

const PAYMENT_OPTIONS = [
  { id: 'UPI', label: 'UPI (Any App)', icon: Smartphone, note: 'Instant verification via Razorpay' },
  { id: 'Google Pay', label: 'Google Pay', icon: Smartphone, note: 'Fast UPI checkout' },
  { id: 'PhonePe', label: 'PhonePe', icon: Smartphone, note: 'Fast UPI checkout' },
  { id: 'Credit Card', label: 'Credit Card', icon: CreditCard, note: 'Visa, Mastercard, Amex via Razorpay' },
  { id: 'Debit Card', label: 'Debit Card', icon: CreditCard, note: 'All major banks via Razorpay' },
  { id: 'Cash on Delivery', label: 'Cash on Delivery', icon: Truck, note: 'Pay upon delivery (India)' },
];

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { items, subtotal, discountAmount, shippingCharge, totalAmount, coupon, clearCart } = useCart();
  const { showToast } = useToast();

  const [paymentConfig, setPaymentConfig] = useState({ razorpayConfigured: false });
  const [submitting, setSubmitting] = useState(false);
  const [sandboxModalOrder, setSandboxModalOrder] = useState(null);

  const defaultAddr = user?.addresses?.find((a) => a.isDefault) || user?.addresses?.[0];

  const [form, setForm] = useState({
    fullName: defaultAddr?.fullName || user?.name || '',
    email: user?.email || '',
    phone: defaultAddr?.phone || user?.phone || '',
    addressLine: defaultAddr?.addressLine || '',
    city: defaultAddr?.city || '',
    state: defaultAddr?.state || '',
    country: defaultAddr?.country || 'India',
    pincode: defaultAddr?.pincode || '',
    paymentMethod: 'UPI',
  });

  useEffect(() => {
    paymentAPI.getConfig().then(setPaymentConfig).catch(() => {});
  }, []);

  const handleSelectSavedAddress = (addr) => {
    setForm((prev) => ({
      ...prev,
      fullName: addr.fullName,
      phone: addr.phone,
      addressLine: addr.addressLine,
      city: addr.city,
      state: addr.state,
      country: addr.country || 'India',
      pincode: addr.pincode,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (items.length === 0) {
      showToast('Your bag is empty.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const orderRes = await orderAPI.create({
        customerInfo: {
          fullName: form.fullName,
          email: form.email,
          phone: form.phone,
        },
        shippingAddress: {
          addressLine: form.addressLine,
          city: form.city,
          state: form.state,
          country: form.country,
          pincode: form.pincode,
        },
        items: items.map((i) => ({
          productId: i.productId,
          name: i.name,
          image: i.image,
          size: i.size,
          color: i.color,
          quantity: i.quantity,
        })),
        couponCode: coupon?.code || '',
        paymentMethod: form.paymentMethod,
      });

      const createdOrder = orderRes.order;

      if (form.paymentMethod === 'Cash on Delivery') {
        clearCart();
        navigate(`/order-success/${createdOrder.orderId}`);
        return;
      }

      // Online payment via Razorpay
      const rzpInit = await paymentAPI.createRazorpayOrder(createdOrder.orderId);

      if (rzpInit.sandboxMode) {
        setSandboxModalOrder({
          order: createdOrder,
          razorpayOrderId: rzpInit.razorpayOrderId,
        });
        setSubmitting(false);
        return;
      }

      if (!window.Razorpay) {
        throw new Error('Razorpay Checkout SDK failed to load. Check your internet connection.');
      }

      const options = {
        key: rzpInit.keyId,
        amount: rzpInit.amount,
        currency: rzpInit.currency,
        name: 'ABIXO',
        description: `Order ${createdOrder.orderId}`,
        order_id: rzpInit.razorpayOrderId,
        prefill: {
          name: form.fullName,
          email: form.email,
          contact: form.phone,
        },
        theme: { color: '#090909' },
        handler: async (response) => {
          try {
            await paymentAPI.verifyPayment({
              orderId: createdOrder.orderId,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            clearCart();
            navigate(`/order-success/${createdOrder.orderId}`);
          } catch (err) {
            showToast(err.message, 'error');
          }
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', (resp) => {
        showToast(resp.error?.description || 'Payment failed or cancelled.', 'error');
      });
      rzp.open();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmSandboxPayment = async () => {
    if (!sandboxModalOrder) return;
    setSubmitting(true);
    try {
      await paymentAPI.verifyPayment({
        orderId: sandboxModalOrder.order.orderId,
        sandboxConfirm: true,
      });
      const id = sandboxModalOrder.order.orderId;
      setSandboxModalOrder(null);
      clearCart();
      navigate(`/order-success/${id}`);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (items.length === 0 && !sandboxModalOrder) {
    return (
      <div className="abixo-container py-24 text-center">
        <h1 className="font-display text-3xl uppercase">Nothing to Checkout</h1>
        <Link to="/shop" className="abixo-btn-primary mt-6">
          Return to Shop
        </Link>
      </div>
    );
  }

  return (
    <div className="abixo-container py-10 sm:py-16">
      <SEOHead title="Checkout" description="Secure ABIXO checkout via Razorpay UPI, Cards, or Cash on Delivery." />

      <div className="border-b border-[#BFC0C0]/40 pb-6 mb-10 flex items-center justify-between">
        <div>
          <p className="text-[10px] uppercase tracking-[0.26em] text-[#242424]/70 font-semibold">
            Encrypted Checkout
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold uppercase tracking-tight mt-1">
            Shipping & Payment
          </h1>
        </div>
        <span className="hidden sm:inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.18em] text-[#242424]">
          <Lock className="w-3.5 h-3.5" /> 256-Bit SSL Protected
        </span>
      </div>

      <form onSubmit={handleSubmit} className="grid lg:grid-cols-12 gap-10">
        {/* Left: Shipping & Payment Method */}
        <div className="lg:col-span-7 space-y-10">
          {/* Saved Addresses */}
          {user?.addresses?.length > 0 && (
            <div>
              <p className="text-[11px] uppercase tracking-[0.2em] font-semibold mb-3">
                Saved Delivery Addresses
              </p>
              <div className="grid sm:grid-cols-2 gap-3">
                {user.addresses.map((addr) => (
                  <button
                    key={addr._id}
                    type="button"
                    onClick={() => handleSelectSavedAddress(addr)}
                    className="text-left border border-[#BFC0C0] hover:border-[#090909] p-4 transition-colors"
                  >
                    <p className="text-xs font-bold uppercase">{addr.label} · {addr.fullName}</p>
                    <p className="text-xs text-[#242424]/80 mt-1">
                      {addr.addressLine}, {addr.city}, {addr.state} - {addr.pincode}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Customer Details */}
          <div className="space-y-4">
            <h2 className="font-heading text-lg font-bold uppercase tracking-wider border-b border-[#F5F4F0] pb-2">
              1. Customer Information
            </h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <input
                type="text"
                required
                placeholder="Full Name *"
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                className="abixo-input"
              />
              <input
                type="email"
                required
                placeholder="Email Address *"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="abixo-input"
              />
            </div>
            <input
              type="tel"
              required
              placeholder="Mobile Number *"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="abixo-input"
            />
          </div>

          {/* Delivery Address */}
          <div className="space-y-4">
            <h2 className="font-heading text-lg font-bold uppercase tracking-wider border-b border-[#F5F4F0] pb-2">
              2. Delivery Address
            </h2>
            <input
              type="text"
              required
              placeholder="Street Address, House / Flat No., Landmark *"
              value={form.addressLine}
              onChange={(e) => setForm({ ...form, addressLine: e.target.value })}
              className="abixo-input"
            />
            <div className="grid sm:grid-cols-2 gap-4">
              <input
                type="text"
                required
                placeholder="City *"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="abixo-input"
              />
              <input
                type="text"
                required
                placeholder="State *"
                value={form.state}
                onChange={(e) => setForm({ ...form, state: e.target.value })}
                className="abixo-input"
              />
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <select
                value={form.country}
                onChange={(e) => setForm({ ...form, country: e.target.value })}
                className="abixo-input"
              >
                <option value="India">India</option>
                <option value="United States">United States</option>
              </select>
              <input
                type="text"
                required
                placeholder="Pincode / ZIP Code *"
                value={form.pincode}
                onChange={(e) => setForm({ ...form, pincode: e.target.value })}
                className="abixo-input"
              />
            </div>
          </div>

          {/* Payment Method */}
          <div className="space-y-4">
            <h2 className="font-heading text-lg font-bold uppercase tracking-wider border-b border-[#F5F4F0] pb-2">
              3. Payment Method
            </h2>

            {!paymentConfig.razorpayConfigured && (
              <div className="bg-[#F5F4F0] border border-[#090909]/25 p-4 flex items-start gap-3 text-xs text-[#242424]">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#090909]" />
                <div>
                  <p className="font-semibold uppercase tracking-wider text-[#090909]">
                    Razorpay Test Mode Notice
                  </p>
                  <p className="mt-1">
                    <code>RAZORPAY_KEY_ID</code> is not yet set in <code>backend/.env</code>. Online
                    payments will use the development test verification flow, or you can select Cash on
                    Delivery directly. Never enter real card details in development mode.
                  </p>
                </div>
              </div>
            )}

            <div className="grid sm:grid-cols-2 gap-3">
              {PAYMENT_OPTIONS.map((opt) => {
                const Icon = opt.icon;
                const active = form.paymentMethod === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setForm({ ...form, paymentMethod: opt.id })}
                    className={`text-left p-4 border transition-all flex items-start gap-3 ${
                      active
                        ? 'border-[#090909] bg-[#F5F4F0]'
                        : 'border-[#BFC0C0] hover:border-[#090909]'
                    }`}
                  >
                    <Icon className="w-4 h-4 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider">{opt.label}</p>
                      <p className="text-[11px] text-[#242424]/70 mt-0.5">{opt.note}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Order Review */}
        <div className="lg:col-span-5">
          <div className="bg-[#F5F4F0] p-6 sm:p-8 border border-[#BFC0C0]/40 space-y-5 sticky top-24">
            <h2 className="font-heading text-lg font-bold uppercase tracking-wider border-b border-[#BFC0C0]/50 pb-4">
              Order Review ({items.length})
            </h2>

            <div className="space-y-4 max-h-72 overflow-y-auto pr-1">
              {items.map((item) => (
                <div key={item.key} className="flex gap-3 text-xs">
                  <img
                    src={resolveImageUrl(item.image)}
                    alt={item.name}
                    className="w-14 h-18 object-cover bg-white shrink-0"
                  />
                  <div className="flex-1">
                    <p className="font-semibold uppercase">{item.name}</p>
                    <p className="text-[#242424]/70 mt-0.5">
                      {item.color} · {item.size} · Qty {item.quantity}
                    </p>
                  </div>
                  <span className="font-semibold">{formatPrice(item.price * item.quantity)}</span>
                </div>
              ))}
            </div>

            <div className="space-y-2.5 text-sm border-t border-[#BFC0C0]/50 pt-4">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between">
                  <span>Coupon ({coupon?.code})</span>
                  <span>-{formatPrice(discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Shipping</span>
                <span>{shippingCharge === 0 ? 'FREE' : formatPrice(shippingCharge)}</span>
              </div>
              <div className="flex justify-between text-base font-bold pt-3 border-t border-[#090909]">
                <span>Total Amount</span>
                <span>{formatPrice(totalAmount)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full abixo-btn-primary py-4"
            >
              {submitting
                ? 'Processing Order...'
                : form.paymentMethod === 'Cash on Delivery'
                ? `Place COD Order · ${formatPrice(totalAmount)}`
                : `Pay ${formatPrice(totalAmount)} via ${form.paymentMethod}`}
            </button>

            <p className="text-[11px] text-[#242424]/70 flex items-center justify-center gap-1.5">
              <ShieldCheck className="w-4 h-4" /> Server-verified pricing & encrypted checkout
            </p>
          </div>
        </div>
      </form>

      {/* Sandbox Test Payment Verification Modal */}
      {sandboxModalOrder && (
        <div className="fixed inset-0 z-50 bg-black/65 flex items-center justify-center p-4">
          <div className="bg-white max-w-md w-full p-7 space-y-5 border border-[#090909]">
            <p className="text-[10px] uppercase tracking-[0.24em] font-semibold text-[#242424]/70">
              Development Test Gateway
            </p>
            <h3 className="font-heading text-xl font-bold uppercase">
              Simulate Razorpay Payment Verification
            </h3>
            <p className="text-xs text-[#242424] leading-relaxed">
              Order <strong>{sandboxModalOrder.order.orderId}</strong> created for{' '}
              <strong>{formatPrice(sandboxModalOrder.order.totalAmount)}</strong> via{' '}
              <strong>{sandboxModalOrder.order.paymentMethod}</strong>. Since Razorpay Test Keys are
              not configured in <code>.env</code>, confirm below to run the server-side payment
              verification endpoint.
            </p>
            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={() => setSandboxModalOrder(null)}
                className="abixo-btn-secondary"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={handleConfirmSandboxPayment}
                className="abixo-btn-primary"
              >
                {submitting ? 'Verifying...' : 'Confirm Test Pay'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
