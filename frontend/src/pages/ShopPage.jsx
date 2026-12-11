import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, X, ChevronLeft, ChevronRight } from 'lucide-react';
import SEOHead from '../components/common/SEOHead';
import ProductCard from '../components/common/ProductCard';
import { StaggerGrid, StaggerItem } from '../components/common/MotionPrimitives';
import { productAPI } from '../api/services';
import {
  MENS_CATEGORIES,
  COLLECTIONS_LIST,
  SIZES_LIST,
  COLORS_LIST,
} from '../utils/constants';

const FILTER_CATEGORIES = [
  'T-Shirts',
  'Shirts',
  'Pants',
  ...MENS_CATEGORIES,
];

export default function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const category = searchParams.get('category') || '';
  const collection = searchParams.get('collection') || '';
  const size = searchParams.get('size') || '';
  const color = searchParams.get('color') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const inStock = searchParams.get('inStock') || '';
  const search = searchParams.get('search') || '';
  const sort = searchParams.get('sort') || 'newest';
  const page = Number(searchParams.get('page') || 1);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (!value) {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    if (key !== 'page') next.set('page', '1');
    setSearchParams(next);
  };

  const clearAllFilters = () => {
    setSearchParams({});
  };

  const loadProducts = useCallback(async () => {
    setLoading(true);
    try {
      const data = await productAPI.getAll({
        gender: 'men',
        category,
        collection,
        size,
        color,
        maxPrice,
        inStock,
        search,
        sort,
        page,
        limit: 12,
      });
      setProducts(data.products || []);
      setPagination(data.pagination || { page: 1, pages: 1, total: 0 });
    } catch {
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, [category, collection, size, color, maxPrice, inStock, search, sort, page]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const pageHeading = search
    ? `Search: "${search}"`
    : collection
    ? collection
    : category
    ? category
    : 'Men’s Collection';

  const FilterPanel = (
    <div className="space-y-7">
      {/* Collections */}
      <div>
        <h3 className="text-[11px] uppercase tracking-[0.22em] font-semibold mb-3">Collection</h3>
        <div className="space-y-1.5">
          <button
            onClick={() => updateParam('collection', '')}
            className={`block text-xs py-1 ${
              !collection ? 'font-bold text-[#090909] underline' : 'text-[#242424]/75 hover:text-[#090909]'
            }`}
          >
            All Drops
          </button>
          {COLLECTIONS_LIST.map((col) => (
            <button
              key={col}
              onClick={() => updateParam('collection', collection === col ? '' : col)}
              className={`block text-xs py-1 text-left ${
                collection.toLowerCase() === col.toLowerCase()
                  ? 'font-bold text-[#090909] underline'
                  : 'text-[#242424]/75 hover:text-[#090909]'
              }`}
            >
              {col}
            </button>
          ))}
        </div>
      </div>

      {/* Categories */}
      <div>
        <h3 className="text-[11px] uppercase tracking-[0.22em] font-semibold mb-3">Category</h3>
        <div className="space-y-1.5 max-h-64 overflow-y-auto pr-2">
          <button
            onClick={() => updateParam('category', '')}
            className={`block text-xs py-1 ${
              !category ? 'font-bold text-[#090909] underline' : 'text-[#242424]/75 hover:text-[#090909]'
            }`}
          >
            All Categories
          </button>
          {FILTER_CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => updateParam('category', category === cat ? '' : cat)}
              className={`block text-xs py-1 text-left ${
                category.toLowerCase() === cat.toLowerCase()
                  ? 'font-bold text-[#090909] underline'
                  : 'text-[#242424]/75 hover:text-[#090909]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Size */}
      <div>
        <h3 className="text-[11px] uppercase tracking-[0.22em] font-semibold mb-3">Size</h3>
        <div className="grid grid-cols-3 gap-2">
          {SIZES_LIST.map((sz) => (
            <button
              key={sz}
              onClick={() => updateParam('size', size === sz ? '' : sz)}
                className={`py-2 rounded-full text-xs font-medium border transition-colors ${
                size === sz
                  ? 'bg-[#3652E1] text-white border-[#3652E1]'
                  : 'border-[#CBD2E6] text-[#090909] hover:border-[#3652E1]'
              }`}
            >
              {sz}
            </button>
          ))}
        </div>
      </div>

      {/* Color */}
      <div>
        <h3 className="text-[11px] uppercase tracking-[0.22em] font-semibold mb-3">Colour</h3>
        <div className="space-y-2">
          {COLORS_LIST.map((c) => (
            <button
              key={c.name}
              onClick={() => updateParam('color', color === c.name ? '' : c.name)}
              className="flex items-center gap-2.5 text-xs w-full text-left py-0.5"
            >
              <span
                className={`w-4 h-4 rounded-full border ${
                  color === c.name ? 'ring-2 ring-[#090909] ring-offset-1' : 'border-[#BFC0C0]'
                }`}
                style={{ backgroundColor: c.hex }}
              />
              <span className={color === c.name ? 'font-bold text-[#090909]' : 'text-[#242424]/80'}>
                {c.name}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-[11px] uppercase tracking-[0.22em] font-semibold">Max Price</h3>
          <span className="text-xs font-semibold">{maxPrice ? `₹${maxPrice}` : 'Any'}</span>
        </div>
        <input
          type="range"
          min="1000"
          max="9000"
          step="500"
          value={maxPrice || 9000}
          onChange={(e) =>
            updateParam('maxPrice', e.target.value === '9000' ? '' : e.target.value)
          }
          className="w-full accent-[#090909]"
        />
      </div>

      {/* Availability */}
      <div>
        <label className="flex items-center gap-2.5 text-xs cursor-pointer">
          <input
            type="checkbox"
            checked={inStock === 'true'}
            onChange={(e) => updateParam('inStock', e.target.checked ? 'true' : '')}
            className="w-4 h-4 accent-[#090909]"
          />
          <span className="uppercase tracking-[0.14em] font-medium">In Stock Only</span>
        </label>
      </div>

      <button
        onClick={clearAllFilters}
        className="w-full rounded-full border border-[#090909] py-2.5 text-[11px] uppercase tracking-[0.2em] font-semibold hover:bg-[#090909] hover:text-white transition-colors"
      >
        Reset All Filters
      </button>
    </div>
  );

  return (
    <div className="abixo-container py-10 sm:py-14">
      <SEOHead
        title={pageHeading}
        description={`Shop ${pageHeading} at ABIXO — Exclusive Men’s Luxury Streetwear & Essentials.`}
      />

      {/* Page Header */}
      <div className="border-b border-[#BFC0C0]/40 pb-6 mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[10px] uppercase tracking-[0.26em] text-[#242424]/70 font-semibold mb-1.5">
            ABIXO Menswear · {pagination.total} Pieces
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold uppercase tracking-tight">
            {pageHeading}
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setMobileFiltersOpen(true)}
            className="lg:hidden inline-flex items-center gap-2 border border-[#090909] px-4 py-2.5 text-xs uppercase tracking-[0.18em] font-semibold"
          >
            <SlidersHorizontal className="w-4 h-4" /> Filters
          </button>

          <select
            value={sort}
            onChange={(e) => updateParam('sort', e.target.value)}
            aria-label="Sort products"
            className="rounded-full border border-[#CBD2E6] bg-white px-5 py-2.5 text-xs uppercase tracking-[0.14em] font-medium focus:border-[#3652E1] focus:outline-none"
          >
            <option value="newest">Sort: Newest</option>
            <option value="best_selling">Sort: Best Selling</option>
            <option value="popularity">Sort: Popularity</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="discount">Highest Discount</option>
          </select>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex gap-10">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block w-60 shrink-0">{FilterPanel}</aside>

        {/* Grid */}
        <div className="flex-1">
          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="aspect-[3/4] bg-[#F5F4F0]" />
                  <div className="h-3 bg-[#F5F4F0] mt-3 w-2/3" />
                  <div className="h-3 bg-[#F5F4F0] mt-2 w-1/3" />
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="py-20 text-center border border-[#BFC0C0]/40 bg-[#F5F4F0]/40">
              <p className="text-sm font-semibold uppercase tracking-[0.2em]">
                No pieces match these filters
              </p>
              <p className="text-xs text-[#242424]/70 mt-2">
                Try clearing one or more filters to view the full ABIXO menswear catalog.
              </p>
              <button onClick={clearAllFilters} className="abixo-btn-primary mt-6">
                View All Menswear
              </button>
            </div>
          ) : (
            <>
              <StaggerGrid stagger={0.05} className="grid grid-cols-2 md:grid-cols-3 gap-4 sm:gap-7">
                {products.map((product) => (
                  <StaggerItem key={product._id}>
                    <ProductCard product={product} />
                  </StaggerItem>
                ))}
              </StaggerGrid>

              {/* Pagination */}
              {pagination.pages > 1 && (
                <div className="mt-14 pt-8 border-t border-[#BFC0C0]/40 flex items-center justify-center gap-2">
                  <button
                    disabled={page <= 1}
                    onClick={() => updateParam('page', String(page - 1))}
                    className="p-2.5 border border-[#BFC0C0] disabled:opacity-40 hover:border-[#090909]"
                    aria-label="Previous page"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  {[...Array(pagination.pages)].map((_, idx) => {
                    const p = idx + 1;
                    return (
                      <button
                        key={p}
                        onClick={() => updateParam('page', String(p))}
                        className={`w-10 h-10 text-xs font-semibold border transition-colors ${
                          p === page
                            ? 'bg-[#090909] text-white border-[#090909]'
                            : 'border-[#BFC0C0] text-[#090909] hover:border-[#090909]'
                        }`}
                      >
                        {p}
                      </button>
                    );
                  })}
                  <button
                    disabled={page >= pagination.pages}
                    onClick={() => updateParam('page', String(page + 1))}
                    className="p-2.5 border border-[#BFC0C0] disabled:opacity-40 hover:border-[#090909]"
                    aria-label="Next page"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="relative w-80 max-w-full bg-white h-full overflow-y-auto p-6 z-10">
            <div className="flex items-center justify-between pb-4 mb-6 border-b border-[#BFC0C0]/40">
              <span className="text-xs font-semibold uppercase tracking-[0.22em]">Filters</span>
              <button onClick={() => setMobileFiltersOpen(false)} aria-label="Close filters">
                <X className="w-5 h-5" />
              </button>
            </div>
            {FilterPanel}
          </div>
        </div>
      )}
    </div>
  );
}
