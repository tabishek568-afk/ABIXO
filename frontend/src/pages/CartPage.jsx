import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Trash2, Plus, Minus, Tag, ArrowRight, ShoppingBag, X } from 'lucide-react';
import SEOHead from '../components/common/SEOHead';
import { useCart } from '../context/CartContext';
import { formatPrice, resolveImageUrl } from '../utils/formatters';
import { FREE_SHIPPING_THRESHOLD } from '../utils/constants';
import { useToast } from '../context/ToastContext';

export default function CartPage() {
  const {
    items,
    subtotal,
    discountAmount,
    shippingCharge,
    totalAmount,
    coupon,
    updateQuantity,
    updateVariant,
    removeFromCart,
    applyCoupon,
    removeCoupon,
  } = useCart();
  const { showToast } = useToast();
  const [couponInput, setCouponInput] = useState('');
  const [applying, setApplying] = useState(false);

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    setApplying(true);
    try {
      await applyCoupon(couponInput.trim());
      setCouponInput('');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setApplying(false);
    }
  };

  return (
    <div className="abixo-container py-10 sm:py-16">
      <SEOHead title="Shopping Bag" description="Review your ABIXO shopping bag and apply promo codes." />

      <div className="border-b border-[#BFC0C0]/40 pb-6 mb-10 flex items-end justify-between">
        <div>
          <p className="text-[10px] uppercase tracking-[0.26em] text-[#242424]/70 font-semibold">
            ABIXO Checkout
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold uppercase tracking-tight mt-1">
            Shopping Bag
          </h1>
        </div>
        <Link to="/shop" className="text-xs uppercase tracking-[0.18em] font-semibold underline">
          Continue Shopping
        </Link>
      </div>

      {items.length === 0 ? (
        <div className="py-24 text-center border border-[#BFC0C0]/40 bg-[#F5F4F0]/40">
          <ShoppingBag className="w-12 h-12 mx-auto text-[#BFC0C0] mb-4 stroke-[1.3]" />
          <h2 className="font-heading text-xl uppercase font-bold">Your Shopping Bag Is Empty</h2>
          <p className="text-sm text-[#242424]/75 mt-2">
            Discover our latest oversized streetwear drops and luxury outerwear.
          </p>
          <Link to="/shop" className="abixo-btn-primary mt-6">
            Explore Collection
          </Link>
        </div>
      ) : (
        <div className="grid lg:grid-cols-12 gap-10">
          {/* Items List */}
          <div className="lg:col-span-8 space-y-6">
            {items.map((item) => (
              <div
                key={item.key}
                className="flex flex-col sm:flex-row gap-5 pb-6 border-b border-[#BFC0C0]/40"
              >
                <Link
                  to={`/product/${item.slug}`}
                  className="w-28 sm:w-32 aspect-[3/4] bg-[#F5F4F0] shrink-0 overflow-hidden"
                >
                  <img
                    src={resolveImageUrl(item.image)}
                    alt={item.name}
                    className="w-full h-full object-cover"
                  />
                </Link>

                <div className="flex-1 flex flex-col justify-between gap-4">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <Link
                        to={`/product/${item.slug}`}
                        className="font-heading text-base sm:text-lg font-bold uppercase hover:underline"
                      >
                        {item.name}
                      </Link>
                      <p className="text-sm font-semibold mt-1">{formatPrice(item.price)}</p>
                    </div>
                    <button
                      onClick={() => removeFromCart(item.key)}
                      className="text-[#242424]/60 hover:text-[#090909] p-1"
                      aria-label="Remove item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Variant & Quantity Controls */}
                  <div className="flex flex-wrap items-center gap-4">
                    <div>
                      <label className="block text-[10px] uppercase tracking-wider text-[#242424]/70 mb-1">
                        Size
                      </label>
                      <select
                        value={item.size}
                        onChange={(e) => updateVariant(item.key, e.target.value, item.color)}
                        className="border border-[#BFC0C0] bg-white px-3 py-1.5 text-xs font-medium"
                      >
                        {(item.availableSizes || ['S', 'M', 'L', 'XL']).map((sz) => (
                          <option key={sz} value={sz}>
                            {sz}
                          </option>
                        ))}
                      </select>
                    </div>

                    {item.availableColors?.length > 0 && (
                      <div>
                        <label className="block text-[10px] uppercase tracking-wider text-[#242424]/70 mb-1">
                          Colour
                        </label>
                        <select
                          value={item.color}
                          onChange={(e) => updateVariant(item.key, item.size, e.target.value)}
                          className="border border-[#BFC0C0] bg-white px-3 py-1.5 text-xs font-medium"
                        >
                          {item.availableColors.map((c) => (
                            <option key={c.name} value={c.name}>
                              {c.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}

                    <div>
                      <label className="block text-[10px] uppercase tracking-wider text-[#242424]/70 mb-1">
                        Qty
                      </label>
                      <div className="inline-flex items-center border border-[#BFC0C0]">
                        <button
                          onClick={() => updateQuantity(item.key, -1)}
                          className="px-2.5 py-1.5 hover:bg-[#F5F4F0]"
                          aria-label="Decrease"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-3 text-xs font-semibold">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.key, 1)}
                          className="px-2.5 py-1.5 hover:bg-[#F5F4F0]"
                          aria-label="Increase"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>

                    <div className="sm:ml-auto text-right">
                      <span className="block text-[10px] uppercase tracking-wider text-[#242424]/70">
                        Line Total
                      </span>
                      <span className="text-sm font-bold">
                        {formatPrice(item.price * item.quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-4">
            <div className="bg-[#F5F4F0] p-6 sm:p-8 border border-[#BFC0C0]/40 space-y-6 sticky top-24">
              <h2 className="font-heading text-lg font-bold uppercase tracking-wider border-b border-[#BFC0C0]/50 pb-4">
                Order Summary
              </h2>

              {/* Coupon Form */}
              <div>
                <p className="text-[11px] uppercase tracking-[0.18em] font-semibold mb-2 flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5" /> Promo / Coupon Code
                </p>
                {coupon ? (
                  <div className="flex items-center justify-between bg-white border border-[#090909] px-3.5 py-2.5 text-xs">
                    <div>
                      <span className="font-bold tracking-widest">{coupon.code}</span>
                      <span className="text-[#242424]/70 ml-2">(-{formatPrice(discountAmount)})</span>
                    </div>
                    <button onClick={removeCoupon} aria-label="Remove coupon">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleApplyCoupon} className="flex gap-2">
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      placeholder="Try ABIXO10 or STREET20"
                      className="flex-1 border border-[#BFC0C0] bg-white px-3 py-2 text-xs uppercase focus:border-[#090909] focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={applying}
                      className="bg-[#090909] text-white px-4 py-2 text-[11px] uppercase tracking-widest font-semibold"
                    >
                      {applying ? '...' : 'Apply'}
                    </button>
                  </form>
                )}
              </div>

              {/* Breakdown */}
              <div className="space-y-3 text-sm border-t border-[#BFC0C0]/50 pt-4">
                <div className="flex justify-between">
                  <span className="text-[#242424]">Subtotal</span>
                  <span className="font-medium">{formatPrice(subtotal)}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-[#090909]">
                    <span>Discount ({coupon?.code})</span>
                    <span className="font-semibold">-{formatPrice(discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-[#242424]">
                    Shipping (Free ≥ ₹{FREE_SHIPPING_THRESHOLD})
                  </span>
                  <span className="font-medium">
                    {shippingCharge === 0 ? 'FREE' : formatPrice(shippingCharge)}
                  </span>
                </div>
                <div className="flex justify-between text-base font-bold pt-3 border-t border-[#090909]">
                  <span>Total Payable</span>
                  <span>{formatPrice(totalAmount)}</span>
                </div>
              </div>

              <Link to="/checkout" className="w-full abixo-btn-primary gap-2">
                Proceed to Checkout <ArrowRight className="w-4 h-4" />
              </Link>
              <Link to="/shop" className="block text-center text-xs uppercase tracking-[0.18em] underline">
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
