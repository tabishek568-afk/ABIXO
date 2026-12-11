export function formatPrice(amount) {
  const num = Number(amount) || 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num);
}

export function resolveImageUrl(url) {
  if (!url) return '/images/prod-men-oversized-tee.png';
  if (url.startsWith('http') || url.startsWith('/images/')) return url;
  return url;
}

const RECENT_KEY = 'abixo_recently_viewed';

export function getRecentlyViewed() {
  try {
    const raw = localStorage.getItem(RECENT_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function addRecentlyViewed(product) {
  if (!product?._id) return;
  try {
    const current = getRecentlyViewed().filter((p) => p._id !== product._id);
    const compact = {
      _id: product._id,
      name: product.name,
      slug: product.slug,
      sellingPrice: product.sellingPrice,
      originalPrice: product.originalPrice,
      discountPercentage: product.discountPercentage,
      images: product.images,
      colors: product.colors,
      sizes: product.sizes,
      category: product.category,
      isNewArrival: product.isNewArrival,
      isBestSeller: product.isBestSeller,
    };
    const updated = [compact, ...current].slice(0, 8);
    localStorage.setItem(RECENT_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage quota errors
  }
}
