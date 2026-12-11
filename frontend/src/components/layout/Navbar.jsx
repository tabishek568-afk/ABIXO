import { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Search, User, Heart, ShoppingBag, Menu, X, ShieldCheck, ChevronDown } from 'lucide-react';
import { AnimatePresence, motion, useScroll, useMotionValueEvent } from 'framer-motion';
import AbixoLogo from '../common/AbixoLogo';
import AnnouncementBar from './AnnouncementBar';
import SearchOverlay from './SearchOverlay';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { NAV_CATEGORY_GROUPS } from '../../utils/constants';

export default function Navbar() {
  const { isAuthenticated, isAdmin } = useAuth();
  const { totalCount, setIsDrawerOpen } = useCart();
  const { wishlistCount } = useWishlist();
  const location = useLocation();

  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [hoveredGroup, setHoveredGroup] = useState(null);
  const [scrolled, setScrolled] = useState(false);

  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, 'change', (latest) => {
    setScrolled(latest > 24);
  });

  const isActiveLink = (path) => {
    if (path === '/') return location.pathname === '/';
    const [base, qs] = path.split('?');
    if (location.pathname !== base) return false;
    if (!qs) return true;
    return location.search === `?${qs}`;
  };

  const linkClass = (path) =>
    `text-[11px] font-medium tracking-[0.06em] transition-all duration-300 px-3.5 py-2 rounded-full whitespace-nowrap inline-block ${
      isActiveLink(path)
        ? 'bg-[#090909] text-white font-semibold shadow-md'
        : 'text-white/90 hover:text-white hover:bg-white/15 hover:-translate-y-0.5'
    }`;

  return (
    <>
      <AnnouncementBar />
      <header
        className={`sticky top-0 z-40 text-white transition-all duration-500 ${
          scrolled
            ? 'bg-[#263EC2]/95 backdrop-blur-xl shadow-[0_12px_36px_rgba(9,16,56,0.32)] border-b border-white/25'
            : 'bg-[#3652E1]/95 backdrop-blur-md border-b border-white/15'
        }`}
        onMouseLeave={() => setHoveredGroup(null)}
      >
        <div
          className={`abixo-container flex items-center justify-between gap-3 transition-all duration-300 ${
            scrolled ? 'h-16' : 'h-16 sm:h-20'
          }`}
        >
          {/* Mobile Menu Trigger + Left Logo */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="xl:hidden p-2 rounded-full bg-white/15 border border-white/25 text-white hover:bg-white hover:text-[#090909] transition-colors"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <motion.div whileHover={{ scale: 1.04 }} transition={{ duration: 0.2 }}>
              <Link to="/" aria-label="ABIXO Home">
                <AbixoLogo light size="md" />
              </Link>
            </motion.div>
          </div>

          {/* Center Navigation */}
          <nav className="hidden xl:flex items-center gap-1" aria-label="Main navigation">
            <NavLink to="/" end className={() => linkClass('/')}>
              Home
            </NavLink>
            <Link
              to="/shop?collection=New%20Arrivals"
              className={linkClass('/shop?collection=New%20Arrivals')}
            >
              New Arrivals
            </Link>

            {NAV_CATEGORY_GROUPS.map((group) => (
              <div
                key={group.label}
                className="relative"
                onMouseEnter={() => setHoveredGroup(group.sub ? group.label : null)}
              >
                <Link
                  to={group.to}
                  onClick={() => setHoveredGroup(null)}
                  className={`inline-flex items-center gap-0.5 ${linkClass(group.to)}`}
                >
                  {group.label}
                  {group.sub && <ChevronDown className="w-3 h-3 opacity-70" />}
                </Link>

                <AnimatePresence>
                  {group.sub && hoveredGroup === group.label && (
                    <motion.div
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 4 }}
                      transition={{ duration: 0.18 }}
                      className="absolute left-0 top-full pt-2 z-50"
                    >
                      <div className="bg-[#090909] text-white border border-white/15 rounded-2xl shadow-2xl py-3 px-4 min-w-[200px] space-y-1.5">
                        {group.sub.map((subCat) => (
                          <Link
                            key={subCat}
                            to={`/shop?category=${encodeURIComponent(subCat)}`}
                            onClick={() => setHoveredGroup(null)}
                            className="block text-xs tracking-wide text-white/85 hover:text-white hover:bg-[#3652E1] rounded-full px-3 py-1.5 transition-colors"
                          >
                            {subCat}
                          </Link>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}

            <Link to="/contact" className={linkClass('/contact')}>
              Contact
            </Link>
          </nav>

          {/* Right Circular Utility Icons */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            {isAdmin && (
              <Link
                to="/admin"
                className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-[#090909] text-white px-3.5 py-2 text-[10px] font-semibold uppercase tracking-[0.14em] hover:bg-white hover:text-[#090909] transition-colors"
              >
                <ShieldCheck className="w-3.5 h-3.5" /> Admin
              </Link>
            )}

            <motion.button
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.94 }}
              onClick={() => setSearchOpen(true)}
              aria-label="Search products"
              className="w-9 h-9 rounded-full bg-white/15 border border-white/25 hover:bg-white hover:text-[#090909] flex items-center justify-center transition-colors"
            >
              <Search className="w-4 h-4" />
            </motion.button>

            <motion.div whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.94 }}>
              <Link
                to={isAuthenticated ? '/account' : '/auth'}
                aria-label="Account"
                className="w-9 h-9 rounded-full bg-white/15 border border-white/25 hover:bg-white hover:text-[#090909] flex items-center justify-center transition-colors"
              >
                <User className="w-4 h-4" />
              </Link>
            </motion.div>

            <motion.div whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.94 }}>
              <Link
                to="/wishlist"
                aria-label="Wishlist"
                className="relative w-9 h-9 rounded-full bg-white/15 border border-white/25 hover:bg-white hover:text-[#090909] flex items-center justify-center transition-colors"
              >
                <Heart className="w-4 h-4" />
                {wishlistCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#090909] text-white text-[9px] font-bold flex items-center justify-center">
                    {wishlistCount}
                  </span>
                )}
              </Link>
            </motion.div>

            <motion.button
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.94 }}
              onClick={() => setIsDrawerOpen(true)}
              aria-label="Shopping bag"
              className="relative w-9 h-9 rounded-full bg-white/15 border border-white/25 hover:bg-white hover:text-[#090909] flex items-center justify-center transition-colors"
            >
              <ShoppingBag className="w-4 h-4" />
              {totalCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#090909] text-white text-[9px] font-bold flex items-center justify-center">
                  {totalCount}
                </span>
              )}
            </motion.button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 z-50 bg-black/55 xl:hidden"
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'tween', duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="fixed top-0 left-0 bottom-0 z-50 w-80 bg-[#3652E1] text-white flex flex-col p-6 overflow-y-auto xl:hidden"
            >
              <div className="flex items-center justify-between pb-6 border-b border-white/20">
                <AbixoLogo light size="sm" />
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close menu"
                  className="p-2 rounded-full bg-white/15"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="py-6 flex flex-col gap-2">
                {[
                  { label: 'Home', to: '/' },
                  { label: 'New Arrivals', to: '/shop?collection=New%20Arrivals' },
                  { label: 'T-Shirts', to: '/shop?category=T-Shirts' },
                  { label: 'Shirts', to: '/shop?category=Shirts' },
                  { label: 'Jeans', to: '/shop?category=Jeans' },
                  { label: 'Pants', to: '/shop?category=Pants' },
                  { label: 'Hoodies', to: '/shop?category=Hoodies' },
                  { label: 'Jackets', to: '/shop?category=Jackets' },
                  { label: 'Accessories', to: '/shop?category=Accessories' },
                  { label: 'Contact', to: '/contact' },
                  { label: 'Track Order', to: '/track-order' },
                  { label: 'About ABIXO', to: '/about' },
                ].map((item) => (
                  <Link
                    key={item.label}
                    to={item.to}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`text-xs font-semibold uppercase tracking-[0.18em] px-4 py-2.5 rounded-full transition-colors ${
                      isActiveLink(item.to) ? 'bg-[#090909] text-white' : 'hover:bg-white/15'
                    }`}
                  >
                    {item.label}
                  </Link>
                ))}
                {isAdmin && (
                  <Link
                    to="/admin"
                    onClick={() => setMobileMenuOpen(false)}
                    className="abixo-btn-white mt-4 text-center"
                  >
                    Admin Dashboard
                  </Link>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <SearchOverlay isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
