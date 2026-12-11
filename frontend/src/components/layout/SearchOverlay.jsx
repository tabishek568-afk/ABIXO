import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, X, ArrowRight } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { productAPI } from '../../api/services';
import { formatPrice, resolveImageUrl } from '../../utils/formatters';

export default function SearchOverlay({ isOpen, onClose }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
    } else {
      setQuery('');
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const data = await productAPI.getSuggestions(query);
        setResults(data.products || []);
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 220);
    return () => clearTimeout(timer);
  }, [query, isOpen]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onClose();
    navigate(`/shop?search=${encodeURIComponent(query.trim())}`);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs"
          />
          <motion.div
            initial={{ y: -24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -24, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed top-0 left-0 right-0 z-50 bg-white border-b border-[#BFC0C0]/40 shadow-2xl"
          >
            <div className="abixo-container py-6">
              <form onSubmit={handleSubmit} className="flex items-center gap-4 border-b border-[#090909] pb-3">
                <Search className="w-5 h-5 text-[#090909]" />
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search oversized tees, 480GSM hoodies, cargo pants, jackets..."
                  className="w-full bg-transparent text-base sm:text-lg text-[#090909] placeholder-[#242424]/45 focus:outline-none"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    className="text-xs uppercase tracking-widest text-[#242424] hover:text-[#090909]"
                  >
                    Clear
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close search"
                  className="p-1 text-[#090909] hover:opacity-60"
                >
                  <X className="w-5 h-5" />
                </button>
              </form>

              <div className="mt-6">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-[11px] uppercase tracking-[0.22em] font-semibold text-[#242424]">
                    {query ? 'Suggested Pieces' : 'Trending Searches'}
                  </span>
                  {query && (
                    <button
                      onClick={handleSubmit}
                      className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.2em] font-semibold text-[#090909] hover:underline"
                    >
                      View all results <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {loading ? (
                  <p className="text-xs text-[#242424]/70 py-4">Searching catalog...</p>
                ) : results.length === 0 ? (
                  <p className="text-xs text-[#242424]/70 py-4">No matching products found.</p>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
                    {results.map((prod) => (
                      <Link
                        key={prod._id}
                        to={`/product/${prod.slug}`}
                        onClick={onClose}
                        className="group block"
                      >
                        <div className="aspect-[3/4] bg-[#F5F4F0] overflow-hidden mb-2">
                          <img
                            src={resolveImageUrl(prod.images?.[0]?.url)}
                            alt={prod.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        </div>
                        <p className="text-[10px] uppercase tracking-[0.15em] text-[#242424]/70">
                          {prod.category}
                        </p>
                        <p className="text-xs font-medium text-[#090909] truncate mt-0.5">
                          {prod.name}
                        </p>
                        <p className="text-xs font-semibold text-[#090909] mt-0.5">
                          {formatPrice(prod.sellingPrice)}
                        </p>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
