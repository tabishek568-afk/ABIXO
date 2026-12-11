import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Heart,
  Ruler,
  Truck,
  Star,
  Plus,
  Minus,
  ShieldCheck,
  X,
  ZoomIn,
} from 'lucide-react';
import SEOHead from '../components/common/SEOHead';
import ProductCard from '../components/common/ProductCard';
import { productAPI } from '../api/services';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { SIZE_GUIDE_ROWS } from '../utils/constants';
import {
  formatPrice,
  resolveImageUrl,
  addRecentlyViewed,
  getRecentlyViewed,
} from '../utils/formatters';

export default function ProductDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();

  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [related, setRelated] = useState([]);
  const [recentlyViewed, setRecentlyViewed] = useState([]);
  const [loading, setLoading] = useState(true);

  const [activeImage, setActiveImage] = useState(0);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50, active: false });
  const [selectedColor, setSelectedColor] = useState('');
  const [selectedSize, setSelectedSize] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);

  const [pincode, setPincode] = useState('');
  const [pincodeResult, setPincodeResult] = useState(null);
  const [checkingPincode, setCheckingPincode] = useState(false);

  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    setLoading(true);
    productAPI
      .getBySlug(slug)
      .then((data) => {
        setProduct(data.product);
        setReviews(data.reviews || []);
        setRelated(data.relatedProducts || []);
        setSelectedColor(data.product.colors?.[0]?.name || 'Obsidian Black');
        setSelectedSize(data.product.sizes?.[1] || data.product.sizes?.[0] || 'M');
        setActiveImage(0);
        addRecentlyViewed(data.product);
        setRecentlyViewed(getRecentlyViewed().filter((p) => p._id !== data.product._id));
      })
      .catch(() => {
        setProduct(null);
      })
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="abixo-container py-16 grid lg:grid-cols-2 gap-12 animate-pulse">
        <div className="aspect-[3/4] bg-[#F5F4F0]" />
        <div className="space-y-4 py-8">
          <div className="h-8 bg-[#F5F4F0] w-2/3" />
          <div className="h-6 bg-[#F5F4F0] w-1/3" />
          <div className="h-24 bg-[#F5F4F0] w-full" />
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="abixo-container py-24 text-center">
        <h1 className="font-display text-3xl uppercase">Product Not Found</h1>
        <Link to="/shop" className="abixo-btn-primary mt-6">
          Back to Catalog
        </Link>
      </div>
    );
  }

  const activeVariant = product.variants?.find(
    (v) => v.size === selectedSize && v.color === selectedColor
  );
  const variantStock = activeVariant ? activeVariant.stock : product.totalStock;
  const images = product.images?.length
    ? product.images
    : [{ url: '/images/prod-men-oversized-tee.png', alt: product.name }];

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomOrigin({ x, y, active: true });
  };

  const handleAddToBag = () => {
    if (variantStock < 1) {
      showToast('Selected variant is currently out of stock.', 'error');
      return;
    }
    addToCart(product, { size: selectedSize, color: selectedColor, quantity });
  };

  const handleBuyNow = () => {
    if (variantStock < 1) {
      showToast('Selected variant is currently out of stock.', 'error');
      return;
    }
    addToCart(product, { size: selectedSize, color: selectedColor, quantity }, false);
    navigate('/checkout');
  };

  const handlePincodeCheck = async (e) => {
    e.preventDefault();
    if (!pincode.trim()) return;
    setCheckingPincode(true);
    try {
      const res = await productAPI.checkPincode(pincode.trim());
      setPincodeResult(res);
    } catch (err) {
      setPincodeResult({ serviceable: false, message: err.message });
    } finally {
      setCheckingPincode(false);
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      showToast('Please sign in to submit a review.', 'error');
      navigate('/auth');
      return;
    }
    setSubmittingReview(true);
    try {
      const res = await productAPI.addReview(product._id, {
        rating: reviewRating,
        title: reviewTitle,
        comment: reviewComment,
      });
      setReviews((prev) => [res.review, ...prev]);
      setProduct((prev) => ({ ...prev, rating: res.rating, numReviews: res.numReviews }));
      setReviewTitle('');
      setReviewComment('');
      showToast('Thank you! Your review has been published.');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  const wishlisted = isWishlisted(product._id);

  return (
    <div className="abixo-container py-8 sm:py-14">
      <SEOHead
        title={product.seo?.metaTitle || product.name}
        description={product.seo?.metaDescription || product.description}
      />

      {/* Breadcrumbs */}
      <nav className="text-[11px] uppercase tracking-[0.18em] text-[#242424]/70 mb-6 flex items-center gap-2">
        <Link to="/" className="hover:text-[#090909]">Home</Link>
        <span>/</span>
        <Link to="/shop" className="hover:text-[#090909]">Menswear</Link>
        <span>/</span>
        <Link to={`/shop?category=${encodeURIComponent(product.category)}`} className="hover:text-[#090909]">
          {product.category}
        </Link>
        <span>/</span>
        <span className="text-[#090909] font-medium truncate">{product.name}</span>
      </nav>

      {/* Main Product Grid */}
      <div className="grid lg:grid-cols-12 gap-8 lg:gap-14">
        {/* Left Image Gallery with Zoom */}
        <div className="lg:col-span-7 flex flex-col-reverse sm:flex-row gap-4">
          {images.length > 1 && (
            <div className="flex sm:flex-col gap-3 overflow-x-auto sm:w-20 shrink-0">
              {images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImage(i)}
                  className={`aspect-[3/4] w-16 sm:w-full bg-[#F5F4F0] overflow-hidden border transition-colors ${
                    activeImage === i ? 'border-[#090909]' : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  <img
                    src={resolveImageUrl(img.url)}
                    alt={img.alt || product.name}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}

          <div
            className="flex-1 relative aspect-[3/4] bg-[#F5F4F0] overflow-hidden cursor-zoom-in"
            onMouseMove={handleMouseMove}
            onMouseLeave={() => setZoomOrigin((z) => ({ ...z, active: false }))}
          >
            <img
              src={resolveImageUrl(images[activeImage]?.url)}
              alt={product.name}
              className="w-full h-full object-cover transition-transform duration-200"
              style={
                zoomOrigin.active
                  ? {
                      transform: 'scale(1.75)',
                      transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                    }
                  : undefined
              }
            />
            <span className="absolute bottom-3 right-3 bg-white/90 px-2.5 py-1 text-[10px] uppercase tracking-wider flex items-center gap-1 pointer-events-none">
              <ZoomIn className="w-3 h-3" /> Hover to Zoom
            </span>
          </div>
        </div>

        {/* Right Details Panel */}
        <div className="lg:col-span-5 space-y-6">
          <div>
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-[11px] uppercase tracking-[0.22em] font-semibold text-[#242424]/70">
                ABIXO · {product.category}
              </span>
              <div className="flex items-center gap-1 text-xs">
                <Star className="w-3.5 h-3.5 fill-[#090909]" />
                <span className="font-semibold">{product.rating?.toFixed(1) || '4.8'}</span>
                <span className="text-[#242424]/60">({product.numReviews || reviews.length})</span>
              </div>
            </div>
            <h1 className="font-heading text-2xl sm:text-4xl font-bold uppercase tracking-tight">
              {product.name}
            </h1>
            {product.sku && (
              <p className="text-[11px] uppercase tracking-widest text-[#242424]/50 mt-1">
                SKU: {product.sku}
              </p>
            )}
          </div>

          {/* Pricing */}
          <div className="flex items-baseline gap-3 pb-5 border-b border-[#BFC0C0]/40">
            <span className="text-2xl font-bold text-[#090909]">
              {formatPrice(product.sellingPrice)}
            </span>
            {product.originalPrice > product.sellingPrice && (
              <>
                <span className="text-base text-[#242424]/50 line-through">
                  {formatPrice(product.originalPrice)}
                </span>
                <span className="bg-[#090909] text-white px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-widest">
                  Save {product.discountPercentage}%
                </span>
              </>
            )}
          </div>

          <p className="text-sm text-[#242424] leading-relaxed">{product.description}</p>

          {/* Color Selector */}
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] font-semibold mb-2.5">
              Colour: <span className="font-normal">{selectedColor}</span>
            </p>
            <div className="flex items-center gap-3">
              {(product.colors || []).map((c) => (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => setSelectedColor(c.name)}
                  title={c.name}
                  className={`w-8 h-8 rounded-full border transition-all ${
                    selectedColor === c.name
                      ? 'ring-2 ring-[#090909] ring-offset-2'
                      : 'border-[#BFC0C0]'
                  }`}
                  style={{ backgroundColor: c.hex }}
                />
              ))}
            </div>
          </div>

          {/* Size Selector + Size Guide */}
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <p className="text-[11px] uppercase tracking-[0.2em] font-semibold">
                Size: <span className="font-normal">{selectedSize}</span>
              </p>
              <button
                type="button"
                onClick={() => setSizeGuideOpen(true)}
                className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.16em] font-semibold underline hover:opacity-70"
              >
                <Ruler className="w-3.5 h-3.5" /> Size Guide
              </button>
            </div>
            <div className="grid grid-cols-5 gap-2">
              {(product.sizes || []).map((sz) => {
                const v = product.variants?.find(
                  (item) => item.size === sz && item.color === selectedColor
                );
                const out = v ? v.stock === 0 : false;
                return (
                  <button
                    key={sz}
                    type="button"
                    disabled={out}
                    onClick={() => setSelectedSize(sz)}
                    className={`py-3 text-xs font-semibold border transition-colors ${
                      selectedSize === sz
                        ? 'bg-[#090909] text-white border-[#090909]'
                        : 'border-[#BFC0C0] text-[#090909] hover:border-[#090909]'
                    } disabled:opacity-35 disabled:line-through`}
                  >
                    {sz}
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] mt-2 text-[#242424]/75">
              {variantStock > 5
                ? `In Stock (${variantStock} available in ${selectedColor} / ${selectedSize})`
                : variantStock > 0
                ? `Low Stock — only ${variantStock} left in ${selectedSize}`
                : 'Currently Sold Out in this variant'}
            </p>
          </div>

          {/* Quantity + Actions */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center gap-3">
              <div className="inline-flex items-center border border-[#090909] h-12">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="px-3.5 h-full hover:bg-[#F5F4F0]"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="px-4 text-sm font-semibold">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(Math.max(1, variantStock), q + 1))}
                  className="px-3.5 h-full hover:bg-[#F5F4F0]"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleAddToBag}
                disabled={variantStock === 0}
                className="flex-1 abixo-btn-primary h-12"
              >
                Add to Bag
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(product)}
                aria-label="Save to wishlist"
                className="w-12 h-12 border border-[#090909] flex items-center justify-center hover:bg-[#F5F4F0]"
              >
                <Heart className={`w-5 h-5 ${wishlisted ? 'fill-[#090909]' : ''}`} />
              </button>
            </div>

            <button
              type="button"
              onClick={handleBuyNow}
              disabled={variantStock === 0}
              className="w-full abixo-btn-secondary h-12"
            >
              Buy Now — Express Checkout
            </button>
          </div>

          {/* Delivery Pincode Checker */}
          <div className="bg-[#F5F4F0] p-4 border border-[#BFC0C0]/40 space-y-2.5">
            <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] font-semibold">
              <Truck className="w-4 h-4" /> Check Delivery Availability
            </div>
            <form onSubmit={handlePincodeCheck} className="flex gap-2">
              <input
                type="text"
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                placeholder="Enter India Pincode (e.g. 400050) or US ZIP"
                className="flex-1 border border-[#BFC0C0] bg-white px-3 py-2 text-xs focus:border-[#090909] focus:outline-none"
              />
              <button
                type="submit"
                disabled={checkingPincode}
                className="bg-[#090909] text-white px-4 py-2 text-[11px] uppercase tracking-[0.18em] font-semibold"
              >
                {checkingPincode ? '...' : 'Check'}
              </button>
            </form>
            {pincodeResult && (
              <p
                className={`text-xs ${
                  pincodeResult.serviceable ? 'text-[#090909]' : 'text-red-600'
                }`}
              >
                {pincodeResult.message}
              </p>
            )}
          </div>

          {/* Fabric & Fit Specs */}
          <div className="border-t border-[#BFC0C0]/40 pt-5 space-y-3 text-xs text-[#242424]">
            <p>
              <span className="font-semibold uppercase tracking-wider text-[#090909]">
                Fabric & Care:{' '}
              </span>
              {product.fabricDetails}
            </p>
            <p>
              <span className="font-semibold uppercase tracking-wider text-[#090909]">
                Silhouette & Fit:{' '}
              </span>
              {product.fitDetails}
            </p>
            <p className="flex items-center gap-2 text-[#090909] font-medium pt-1">
              <ShieldCheck className="w-4 h-4" /> 14-day hassle-free returns & size exchanges
            </p>
          </div>
        </div>
      </div>

      {/* Customer Reviews Section */}
      <section className="mt-20 pt-14 border-t border-[#BFC0C0]/40 grid lg:grid-cols-12 gap-10">
        <div className="lg:col-span-4 space-y-4">
          <p className="text-[10px] uppercase tracking-[0.24em] text-[#242424]/70 font-semibold">
            Verified Feedback
          </p>
          <h2 className="font-heading text-2xl font-bold uppercase">Customer Reviews</h2>
          <div className="flex items-center gap-3">
            <span className="font-display text-4xl font-extrabold">
              {product.rating?.toFixed(1) || '4.8'}
            </span>
            <div>
              <div className="flex gap-1">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-[#090909]" />
                ))}
              </div>
              <p className="text-xs text-[#242424]/70 mt-1">Based on {reviews.length} reviews</p>
            </div>
          </div>

          <form onSubmit={handleSubmitReview} className="pt-4 space-y-3 border-t border-[#F5F4F0]">
            <p className="text-xs font-semibold uppercase tracking-[0.18em]">Write a Review</p>
            <select
              value={reviewRating}
              onChange={(e) => setReviewRating(Number(e.target.value))}
              className="abixo-input text-xs"
            >
              <option value={5}>5 Stars — Exceptional</option>
              <option value={4}>4 Stars — Very Good</option>
              <option value={3}>3 Stars — Good</option>
              <option value={2}>2 Stars — Fair</option>
              <option value={1}>1 Star — Poor</option>
            </select>
            <input
              type="text"
              placeholder="Review headline"
              value={reviewTitle}
              onChange={(e) => setReviewTitle(e.target.value)}
              className="abixo-input text-xs"
            />
            <textarea
              rows={3}
              required
              placeholder="Share your thoughts on fit, fabric weight, and styling..."
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              className="abixo-input text-xs"
            />
            <button type="submit" disabled={submittingReview} className="abixo-btn-primary w-full">
              {submittingReview ? 'Submitting...' : 'Submit Review'}
            </button>
          </form>
        </div>

        <div className="lg:col-span-8 space-y-4">
          {reviews.length === 0 ? (
            <p className="text-sm text-[#242424]/70">No reviews yet. Be the first to review this piece.</p>
          ) : (
            reviews.map((r) => (
              <div key={r._id} className="border border-[#BFC0C0]/40 p-6 bg-[#F5F4F0]/30">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-1">
                    {[...Array(r.rating)].map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-[#090909]" />
                    ))}
                  </div>
                  <span className="text-[10px] uppercase tracking-widest text-[#242424]/60">
                    {new Date(r.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <h4 className="text-sm font-semibold">{r.title}</h4>
                <p className="text-sm text-[#242424] mt-1.5">{r.comment}</p>
                <p className="text-[11px] uppercase tracking-wider text-[#242424]/70 mt-3">
                  {r.userName} · Verified Buyer
                </p>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mt-20 pt-14 border-t border-[#BFC0C0]/40">
          <h2 className="font-heading text-2xl font-bold uppercase mb-8">You May Also Like</h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-7">
            {related.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Recently Viewed */}
      {recentlyViewed.length > 0 && (
        <section className="mt-16 pt-12 border-t border-[#BFC0C0]/40">
          <h2 className="font-heading text-xl font-bold uppercase mb-7">Recently Viewed</h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-7">
            {recentlyViewed.slice(0, 4).map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Size Guide Modal */}
      {sizeGuideOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white max-w-lg w-full p-6 sm:p-8 relative">
            <button
              onClick={() => setSizeGuideOpen(false)}
              className="absolute top-5 right-5"
              aria-label="Close size guide"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="font-heading text-xl font-bold uppercase mb-2">ABIXO Size Guide</h3>
            <p className="text-xs text-[#242424]/75 mb-5">
              Measurements in inches. Oversized styles feature an intentional dropped shoulder.
            </p>
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="border-b border-[#090909] uppercase tracking-wider">
                  <th className="py-2.5">Size</th>
                  <th className="py-2.5">Chest</th>
                  <th className="py-2.5">Length</th>
                  <th className="py-2.5">Shoulder</th>
                </tr>
              </thead>
              <tbody>
                {SIZE_GUIDE_ROWS.map((row) => (
                  <tr key={row.size} className="border-b border-[#F5F4F0]">
                    <td className="py-2.5 font-semibold">{row.size}</td>
                    <td className="py-2.5">{row.chest}</td>
                    <td className="py-2.5">{row.length}</td>
                    <td className="py-2.5">{row.shoulder}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
