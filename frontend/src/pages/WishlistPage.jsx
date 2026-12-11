import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import SEOHead from '../components/common/SEOHead';
import ProductCard from '../components/common/ProductCard';
import { useWishlist } from '../context/WishlistContext';

export default function WishlistPage() {
  const { wishlistItems } = useWishlist();

  return (
    <div className="abixo-container py-12 sm:py-16">
      <SEOHead title="Wishlist" description="Your saved ABIXO pieces." />

      <div className="border-b border-[#BFC0C0]/40 pb-6 mb-10 flex items-end justify-between">
        <div>
          <p className="text-[10px] uppercase tracking-[0.26em] text-[#242424]/70 font-semibold">
            Saved Pieces
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold uppercase tracking-tight mt-1">
            Wishlist ({wishlistItems.length})
          </h1>
        </div>
        <Link to="/shop" className="text-xs uppercase tracking-[0.18em] font-semibold underline">
          Explore More
        </Link>
      </div>

      {wishlistItems.length === 0 ? (
        <div className="py-24 text-center border border-[#BFC0C0]/40 bg-[#F5F4F0]/40">
          <Heart className="w-10 h-10 mx-auto text-[#BFC0C0] mb-4 stroke-[1.3]" />
          <p className="text-sm font-semibold uppercase tracking-widest">No saved pieces yet</p>
          <Link to="/shop" className="abixo-btn-primary mt-6">
            Shop Collection
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-7">
          {wishlistItems.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
