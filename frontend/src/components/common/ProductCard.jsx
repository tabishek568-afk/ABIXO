import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, Plus } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { formatPrice, resolveImageUrl } from '../../utils/formatters';
import { LUXURY_EASE } from './MotionPrimitives';

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const [selectedSize, setSelectedSize] = useState(product.sizes?.[1] || product.sizes?.[0] || 'M');
  const [selectedColor, setSelectedColor] = useState(product.colors?.[0]?.name || 'Obsidian Black');

  const wishlisted = isWishlisted(product._id);

  const handleQuickAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product, { size: selectedSize, color: selectedColor, quantity: 1 });
  };

  return (
    <motion.div
      whileHover={{ y: -6 }}
      transition={{ duration: 0.35, ease: LUXURY_EASE }}
      className="group flex flex-col will-change-transform"
    >
      {/* Image Frame */}
      <div className="relative aspect-[3/4] rounded-2xl bg-[#F4F6FC] overflow-hidden border border-[#CBD2E6]/40 group-hover:border-[#3652E1]/50 group-hover:shadow-[0_20px_40px_rgba(54,82,225,0.14)] transition-all duration-500">
        <Link to={`/product/${product.slug}`} className="block w-full h-full">
          <img
            src={resolveImageUrl(product.images?.[0]?.url)}
            alt={product.name}
            loading="lazy"
            className="w-full h-full object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.07]"
          />
        </Link>

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 pointer-events-none">
          {product.isNewArrival && (
            <span className="rounded-full bg-[#3652E1] text-white px-3 py-1 text-[9px] font-semibold uppercase tracking-[0.16em] shadow-sm">
              New
            </span>
          )}
          {product.isBestSeller && (
            <span className="rounded-full bg-[#090909] text-white px-3 py-1 text-[9px] font-semibold uppercase tracking-[0.16em] shadow-sm">
              Best Seller
            </span>
          )}
          {product.discountPercentage > 0 && (
            <span className="rounded-full bg-white text-[#090909] border border-[#090909]/10 px-3 py-1 text-[9px] font-bold uppercase tracking-[0.14em]">
              -{product.discountPercentage}%
            </span>
          )}
        </div>

        {/* Wishlist Button */}
        <motion.button
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.88 }}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleWishlist(product);
          }}
          aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/95 hover:bg-[#3652E1] hover:text-white flex items-center justify-center shadow-sm transition-colors duration-300"
        >
          <Heart
            className={`w-4 h-4 transition-colors duration-300 ${
              wishlisted ? 'fill-current text-[#3652E1] group-hover:text-current' : ''
            }`}
          />
        </motion.button>

        {/* Quick Add Overlay */}
        <div className="absolute inset-x-2.5 bottom-2.5 rounded-xl bg-white/95 backdrop-blur-md border border-[#CBD2E6]/60 p-3 translate-y-[125%] opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] shadow-lg">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-[9px] uppercase tracking-[0.16em] text-[#1A1C24] font-semibold">
              Size
            </span>
            <div className="flex items-center gap-1 flex-wrap justify-end">
              {(product.sizes || ['S', 'M', 'L', 'XL']).slice(0, 5).map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setSelectedSize(sz);
                  }}
                  className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border transition-all duration-200 ${
                    selectedSize === sz
                      ? 'bg-[#090909] text-white border-[#090909]'
                      : 'border-[#CBD2E6] text-[#090909] hover:border-[#3652E1]'
                  }`}
                >
                  {sz}
                </button>
              ))}
            </div>
          </div>
          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            onClick={handleQuickAdd}
            disabled={product.totalStock === 0}
            className="w-full rounded-full bg-[#3652E1] text-white py-2 text-[10px] font-semibold uppercase tracking-[0.18em] hover:bg-[#090909] transition-colors duration-300 flex items-center justify-center gap-1.5 disabled:opacity-50"
          >
            <Plus className="w-3.5 h-3.5" />
            {product.totalStock === 0 ? 'Out of Stock' : 'Quick Add'}
          </motion.button>
        </div>
      </div>

      {/* Meta Info with smooth fade-in transition */}
      <motion.div
        initial={{ opacity: 0.85 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="pt-3.5 px-1 flex flex-col gap-1.5"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-[10px] uppercase tracking-[0.18em] font-semibold text-[#3652E1]">
            {product.category}
          </span>
          <div className="flex items-center gap-1.5">
            {(product.colors || []).map((c) => (
              <button
                key={c.name}
                type="button"
                title={c.name}
                onClick={() => setSelectedColor(c.name)}
                className={`w-3 h-3 rounded-full border transition-transform duration-200 hover:scale-110 ${
                  selectedColor === c.name ? 'ring-1 ring-[#3652E1] ring-offset-1' : 'border-[#CBD2E6]'
                }`}
                style={{ backgroundColor: c.hex }}
              />
            ))}
          </div>
        </div>

        <Link
          to={`/product/${product.slug}`}
          className="text-sm font-semibold text-[#090909] group-hover:text-[#3652E1] transition-colors duration-300 line-clamp-1"
        >
          {product.name}
        </Link>

        {/* Price Row */}
        <div className="flex items-center gap-2 text-xs sm:text-sm">
          <span className="font-bold text-[#090909]">
            {formatPrice(product.sellingPrice)}
          </span>
          {product.originalPrice > product.sellingPrice && (
            <>
              <span className="text-[#1A1C24]/45 line-through text-xs">
                {formatPrice(product.originalPrice)}
              </span>
              <span className="rounded-full text-[10px] font-semibold uppercase tracking-wider text-[#3652E1] bg-[#F4F6FC] px-2 py-0.5">
                {product.discountPercentage}% OFF
              </span>
            </>
          )}
        </div>

        <p className="text-[10px] uppercase tracking-[0.12em] text-[#1A1C24]/55">
          Sizes: {(product.sizes || []).join(' · ')}
        </p>
      </motion.div>
    </motion.div>
  );
}
