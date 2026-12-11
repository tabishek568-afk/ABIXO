import { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { FREE_SHIPPING_THRESHOLD, STANDARD_SHIPPING_CHARGE } from '../utils/constants';
import { couponAPI } from '../api/services';
import { useToast } from './ToastContext';

const CartContext = createContext(null);
const CART_KEY = 'abixo_cart_v1';

export function CartProvider({ children }) {
  const { showToast } = useToast();
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem(CART_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [coupon, setCoupon] = useState(null);

  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
  }, [items]);

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [items]
  );

  const discountAmount = useMemo(() => {
    if (!coupon) return 0;
    return Math.min(subtotal, coupon.discountAmount || 0);
  }, [coupon, subtotal]);

  const afterDiscount = Math.max(0, subtotal - discountAmount);
  const shippingCharge =
    items.length === 0 ? 0 : afterDiscount >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_CHARGE;
  const totalAmount = afterDiscount + shippingCharge;
  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);

  const addToCart = (product, { size, color, quantity = 1 }, openDrawer = true) => {
    const selectedSize = size || product.sizes?.[0] || 'M';
    const selectedColor = color || product.colors?.[0]?.name || 'Obsidian Black';
    const key = `${product._id}-${selectedSize}-${selectedColor}`;

    setItems((prev) => {
      const existing = prev.find((i) => i.key === key);
      if (existing) {
        return prev.map((i) =>
          i.key === key ? { ...i, quantity: i.quantity + quantity } : i
        );
      }
      return [
        ...prev,
        {
          key,
          productId: product._id,
          name: product.name,
          slug: product.slug,
          image: product.images?.[0]?.url || '/images/prod-men-oversized-tee.png',
          price: product.sellingPrice,
          originalPrice: product.originalPrice,
          size: selectedSize,
          color: selectedColor,
          availableSizes: product.sizes || ['S', 'M', 'L', 'XL'],
          availableColors: product.colors || [],
          quantity,
        },
      ];
    });

    showToast(`Added ${product.name} (${selectedSize}) to bag`);
    if (openDrawer) setIsDrawerOpen(true);
  };

  const removeFromCart = (key) => {
    setItems((prev) => prev.filter((i) => i.key !== key));
  };

  const updateQuantity = (key, delta) => {
    setItems((prev) =>
      prev
        .map((i) => (i.key === key ? { ...i, quantity: i.quantity + delta } : i))
        .filter((i) => i.quantity > 0)
    );
  };

  const updateVariant = (oldKey, newSize, newColor) => {
    setItems((prev) => {
      const target = prev.find((i) => i.key === oldKey);
      if (!target) return prev;
      const nextSize = newSize || target.size;
      const nextColor = newColor || target.color;
      const newKey = `${target.productId}-${nextSize}-${nextColor}`;
      if (newKey === oldKey) return prev;

      const duplicate = prev.find((i) => i.key === newKey);
      if (duplicate) {
        return prev
          .filter((i) => i.key !== oldKey)
          .map((i) =>
            i.key === newKey ? { ...i, quantity: i.quantity + target.quantity } : i
          );
      }
      return prev.map((i) =>
        i.key === oldKey ? { ...i, key: newKey, size: nextSize, color: nextColor } : i
      );
    });
  };

  const applyCoupon = async (code) => {
    const res = await couponAPI.validate(code, subtotal);
    setCoupon({ code: res.code, discountAmount: res.discountAmount, description: res.description });
    showToast(res.message);
    return res;
  };

  const removeCoupon = () => {
    setCoupon(null);
  };

  const clearCart = () => {
    setItems([]);
    setCoupon(null);
    localStorage.removeItem(CART_KEY);
  };

  return (
    <CartContext.Provider
      value={{
        items,
        totalCount,
        subtotal,
        discountAmount,
        shippingCharge,
        totalAmount,
        coupon,
        isDrawerOpen,
        setIsDrawerOpen,
        addToCart,
        removeFromCart,
        updateQuantity,
        updateVariant,
        applyCoupon,
        removeCoupon,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
