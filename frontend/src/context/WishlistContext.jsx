import { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { authAPI } from '../api/services';
import { useToast } from './ToastContext';

const WishlistContext = createContext(null);
const WISHLIST_KEY = 'abixo_wishlist_guest';

export function WishlistProvider({ children }) {
  const { user, isAuthenticated, updateUserState } = useAuth();
  const { showToast } = useToast();
  const [guestWishlist, setGuestWishlist] = useState(() => {
    try {
      const raw = localStorage.getItem(WISHLIST_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(WISHLIST_KEY, JSON.stringify(guestWishlist));
  }, [guestWishlist]);

  const wishlistItems = isAuthenticated ? user?.wishlist || [] : guestWishlist;

  const isWishlisted = (productId) =>
    wishlistItems.some((item) => (typeof item === 'string' ? item : item._id) === productId);

  const toggleWishlist = async (product) => {
    const productId = product._id;
    if (isAuthenticated) {
      const res = await authAPI.toggleWishlist(productId);
      updateUserState({ ...user, wishlist: res.wishlist });
      showToast(res.message);
      return;
    }

    setGuestWishlist((prev) => {
      const exists = prev.some((p) => p._id === productId);
      if (exists) {
        showToast('Removed from wishlist');
        return prev.filter((p) => p._id !== productId);
      }
      showToast('Saved to wishlist');
      return [product, ...prev];
    });
  };

  return (
    <WishlistContext.Provider
      value={{
        wishlistItems,
        wishlistCount: wishlistItems.length,
        isWishlisted,
        toggleWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export const useWishlist = () => useContext(WishlistContext);
