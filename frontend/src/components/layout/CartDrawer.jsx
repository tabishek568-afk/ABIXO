import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Plus, Minus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { formatPrice, resolveImageUrl } from '../../utils/formatters';
import { FREE_SHIPPING_THRESHOLD } from '../../utils/constants';

export default function CartDrawer() {
  const {
    items,
    totalCount,
    subtotal,
    isDrawerOpen,
    setIsDrawerOpen,
    updateQuantity,
    removeFromCart,
  } = useCart();

  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const shippingProgress = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);

  return (
    <AnimatePresence>
      {isDrawerOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsDrawerOpen(false)}
            className="fixed inset-0 z-50 bg-black/50"
          />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'tween', duration: 0.28 }}
            className="fixed top-0 right-0 bottom-0 z-50 w-full max-w-md bg-white flex flex-col shadow-2xl"
          >
            {/* Header */}
            <div className="px-6 py-5 border-b border-[#BFC0C0]/40 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-4 h-4" />
                <span className="text-xs font-semibold uppercase tracking-[0.22em]">
                  Shopping Bag ({totalCount})
                </span>
              </div>
              <button
                onClick={() => setIsDrawerOpen(false)}
                aria-label="Close bag"
                className="p-1 hover:opacity-60 transition-opacity"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Free Shipping Meter */}
            <div className="px-6 py-3 bg-[#F5F4F0] border-b border-[#BFC0C0]/30">
              <p className="text-[11px] uppercase tracking-[0.14em] font-medium text-[#090909] mb-2">
                {remainingForFreeShipping === 0
                  ? 'You unlocked FREE express shipping'
                  : `Add ${formatPrice(remainingForFreeShipping)} more for FREE shipping`}
              </p>
              <div className="w-full h-1 bg-[#BFC0C0]/50 overflow-hidden">
                <div
                  className="h-full bg-[#090909] transition-all duration-500"
                  style={{ width: `${shippingProgress}%` }}
                />
              </div>
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <ShoppingBag className="w-10 h-10 text-[#BFC0C0] mb-4 stroke-[1.3]" />
                  <p className="text-sm font-medium uppercase tracking-[0.18em]">Your bag is empty</p>
                  <p className="text-xs text-[#242424]/70 mt-2 max-w-xs">
                    Explore our latest heavyweight oversized streetwear and tailored essentials.
                  </p>
                  <Link
                    to="/shop"
                    onClick={() => setIsDrawerOpen(false)}
                    className="abixo-btn-primary mt-6"
                  >
                    Shop Collection
                  </Link>
                </div>
              ) : (
                items.map((item) => (
                  <div key={item.key} className="flex gap-4 pb-5 border-b border-[#BFC0C0]/30">
                    <Link
                      to={`/product/${item.slug}`}
                      onClick={() => setIsDrawerOpen(false)}
                      className="w-20 h-26 bg-[#F5F4F0] shrink-0 overflow-hidden"
                    >
                      <img
                        src={resolveImageUrl(item.image)}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    </Link>
                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <Link
                            to={`/product/${item.slug}`}
                            onClick={() => setIsDrawerOpen(false)}
                            className="text-xs font-semibold uppercase tracking-wide text-[#090909] hover:underline line-clamp-2"
                          >
                            {item.name}
                          </Link>
                          <button
                            onClick={() => removeFromCart(item.key)}
                            aria-label="Remove item"
                            className="text-[#242424]/60 hover:text-[#090909]"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <p className="text-[11px] text-[#242424]/75 mt-1">
                          {item.color} · Size {item.size}
                        </p>
                      </div>

                      <div className="flex items-center justify-between mt-3">
                        <div className="inline-flex items-center border border-[#BFC0C0]">
                          <button
                            onClick={() => updateQuantity(item.key, -1)}
                            className="px-2 py-1 hover:bg-[#F5F4F0]"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="px-2.5 text-xs font-medium">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.key, 1)}
                            className="px-2 py-1 hover:bg-[#F5F4F0]"
                            aria-label="Increase quantity"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                        <span className="text-xs font-semibold">
                          {formatPrice(item.price * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="p-6 border-t border-[#BFC0C0]/40 bg-white space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="uppercase tracking-[0.16em] text-xs text-[#242424]">Subtotal</span>
                  <span className="font-semibold text-base">{formatPrice(subtotal)}</span>
                </div>
                <p className="text-[11px] text-[#242424]/70">
                  Taxes, coupons, and final shipping calculated at checkout.
                </p>
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <Link
                    to="/cart"
                    onClick={() => setIsDrawerOpen(false)}
                    className="abixo-btn-secondary text-center"
                  >
                    View Bag
                  </Link>
                  <Link
                    to="/checkout"
                    onClick={() => setIsDrawerOpen(false)}
                    className="abixo-btn-primary text-center gap-1.5"
                  >
                    Checkout <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
