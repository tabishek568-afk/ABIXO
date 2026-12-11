import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Package, Check, Search } from 'lucide-react';
import SEOHead from '../components/common/SEOHead';
import { orderAPI } from '../api/services';
import { ORDER_STEPS } from '../utils/constants';
import { formatPrice, resolveImageUrl } from '../utils/formatters';

export default function OrderTrackingPage() {
  const [searchParams] = useSearchParams();
  const [orderIdInput, setOrderIdInput] = useState(searchParams.get('id') || 'ABX-20261206-1042');
  const [emailInput, setEmailInput] = useState('');
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchOrder = useCallback(async (id, email) => {
    if (!id.trim()) return;
    setLoading(true);
    setError('');
    try {
      const res = await orderAPI.track(id.trim(), email.trim());
      setOrder(res.order);
    } catch (err) {
      setOrder(null);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const initialId = searchParams.get('id');
    if (initialId) {
      setOrderIdInput(initialId);
      fetchOrder(initialId, '');
    }
  }, [searchParams, fetchOrder]);

  const handleSubmit = (e) => {
    e.preventDefault();
    fetchOrder(orderIdInput, emailInput);
  };

  const activeStepIndex = order ? ORDER_STEPS.indexOf(order.orderStatus) : -1;

  return (
    <div className="abixo-container py-12 sm:py-16 max-w-4xl">
      <SEOHead title="Track Order" description="Track your ABIXO order status in real time." />

      <div className="text-center mb-10">
        <p className="text-[10px] uppercase tracking-[0.26em] text-[#242424]/70 font-semibold">
          Real-Time Logistics
        </p>
        <h1 className="font-display text-3xl sm:text-5xl font-extrabold uppercase tracking-tight mt-2">
          Track Your Order
        </h1>
        <p className="text-sm text-[#242424]/75 mt-2">
          Enter your ABIXO Order ID (for example <code>ABX-20261206-1042</code>) to view live dispatch status.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-[#F5F4F0] p-6 border border-[#BFC0C0]/40 grid sm:grid-cols-12 gap-3 mb-10"
      >
        <input
          type="text"
          required
          value={orderIdInput}
          onChange={(e) => setOrderIdInput(e.target.value)}
          placeholder="Order ID (e.g. ABX-20261206-1042)"
          className="sm:col-span-5 abixo-input uppercase"
        />
        <input
          type="email"
          value={emailInput}
          onChange={(e) => setEmailInput(e.target.value)}
          placeholder="Email (optional for verification)"
          className="sm:col-span-4 abixo-input"
        />
        <button type="submit" disabled={loading} className="sm:col-span-3 abixo-btn-primary gap-2">
          <Search className="w-4 h-4" /> {loading ? 'Checking...' : 'Track'}
        </button>
      </form>

      {error && (
        <div className="border border-red-500/40 bg-red-50 p-4 text-xs text-red-700 text-center">
          {error}
        </div>
      )}

      {order && (
        <div className="border border-[#090909] p-6 sm:p-10 space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#BFC0C0]/40 pb-6">
            <div>
              <p className="text-[10px] uppercase tracking-[0.22em] text-[#242424]/70">Order ID</p>
              <h2 className="font-heading text-2xl font-bold">{order.orderId}</h2>
              <p className="text-xs text-[#242424]/75 mt-1">
                Placed on {new Date(order.createdAt).toLocaleDateString()} · {order.paymentMethod} (
                {order.paymentStatus})
              </p>
            </div>
            <span className="bg-[#090909] text-white px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em]">
              {order.orderStatus}
            </span>
          </div>

          {/* 7-Step Progress Timeline */}
          {order.orderStatus !== 'Cancelled' && order.orderStatus !== 'Refunded' ? (
            <div className="grid grid-cols-2 sm:grid-cols-7 gap-3">
              {ORDER_STEPS.map((step, i) => {
                const done = i <= activeStepIndex;
                return (
                  <div
                    key={step}
                    className={`p-3 border text-center transition-colors ${
                      done ? 'border-[#090909] bg-[#090909] text-white' : 'border-[#BFC0C0]/60 text-[#242424]/60'
                    }`}
                  >
                    <div className="w-6 h-6 mx-auto mb-2 border border-current flex items-center justify-center text-[10px] font-bold">
                      {done ? <Check className="w-3.5 h-3.5" /> : i + 1}
                    </div>
                    <p className="text-[10px] font-semibold uppercase tracking-wider leading-tight">
                      {step}
                    </p>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="bg-[#F5F4F0] p-4 text-xs flex items-center gap-2">
              <Package className="w-4 h-4" />
              <span>
                Status: <strong>{order.orderStatus}</strong> — {order.cancellationReason}
              </span>
            </div>
          )}

          {/* Items & Address */}
          <div className="grid md:grid-cols-2 gap-8 pt-4 border-t border-[#BFC0C0]/40">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-[0.2em] mb-4">Items Ordered</h3>
              <div className="space-y-3">
                {order.items.map((item, idx) => (
                  <div key={idx} className="flex gap-3 text-xs">
                    <img
                      src={resolveImageUrl(item.image)}
                      alt={item.name}
                      className="w-12 h-16 object-cover bg-[#F5F4F0]"
                    />
                    <div className="flex-1">
                      <p className="font-semibold">{item.name}</p>
                      <p className="text-[#242424]/70">
                        {item.color} · {item.size} · Qty {item.quantity}
                      </p>
                    </div>
                    <span className="font-semibold">{formatPrice(item.price * item.quantity)}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="text-xs space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-[0.2em] mb-4">Delivery Details</h3>
              <p className="font-semibold">{order.customerInfo.fullName}</p>
              <p>{order.shippingAddress.addressLine}</p>
              <p>
                {order.shippingAddress.city}, {order.shippingAddress.state} —{' '}
                {order.shippingAddress.pincode}
              </p>
              <p>{order.shippingAddress.country}</p>
              <p className="pt-2 font-bold text-sm">Total: {formatPrice(order.totalAmount)}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
