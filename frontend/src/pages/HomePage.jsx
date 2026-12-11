import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Copy,
  Check,
  Star,
  Instagram,
} from 'lucide-react';
import SEOHead from '../components/common/SEOHead';
import HeroSection from '../components/home/HeroSection';
import ProductCard from '../components/common/ProductCard';
import {
  RevealBlock,
  MaskedTextReveal,
  StaggerGrid,
  StaggerItem,
  ParallaxVisual,
  LUXURY_EASE,
} from '../components/common/MotionPrimitives';
import { productAPI, publicAPI, couponAPI } from '../api/services';
import { MENS_CATEGORIES, CUSTOMER_TESTIMONIALS } from '../utils/constants';
import { useToast } from '../context/ToastContext';

function SectionHeader({ eyebrow, title, linkText, linkTo, dark = false, extraRight = null }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 sm:mb-10">
      <div>
        {eyebrow && (
          <MaskedTextReveal>
            <p
              className={`text-[10px] uppercase tracking-[0.26em] font-semibold mb-2 ${
                dark ? 'text-white/75' : 'text-[#3652E1]'
              }`}
            >
              {eyebrow}
            </p>
          </MaskedTextReveal>
        )}
        <MaskedTextReveal delay={0.08}>
          <h2
            className={`font-heading text-2xl sm:text-4xl font-bold uppercase tracking-tight ${
              dark ? 'text-white' : 'text-[#090909]'
            }`}
          >
            {title}
          </h2>
        </MaskedTextReveal>
      </div>
      <div className="flex items-center gap-3">
        {extraRight}
        {linkTo && (
          <Link
            to={linkTo}
            className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] border transition-all duration-300 w-fit ${
              dark
                ? 'text-white border-white/40 hover:bg-white hover:text-[#090909]'
                : 'text-[#090909] border-[#090909] hover:bg-[#090909] hover:text-white'
            }`}
          >
            {linkText || 'View All'} <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        )}
      </div>
    </div>
  );
}

export default function HomePage() {
  const { showToast } = useToast();
  const horizontalTrackRef = useRef(null);

  const [newArrivals, setNewArrivals] = useState([]);
  const [bestSellers, setBestSellers] = useState([]);
  const [mensProducts, setMensProducts] = useState([]);
  const [oversizedProducts, setOversizedProducts] = useState([]);
  const [limitedProducts, setLimitedProducts] = useState([]);
  const [accessoriesProducts, setAccessoriesProducts] = useState([]);
  const [offers, setOffers] = useState([]);
  const [copiedCode, setCopiedCode] = useState('');
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribing, setSubscribing] = useState(false);

  useEffect(() => {
    Promise.all([
      productAPI.getAll({ collection: 'New Arrivals', limit: 4 }).catch(() => ({ products: [] })),
      productAPI.getAll({ collection: 'Best Sellers', limit: 4 }).catch(() => ({ products: [] })),
      productAPI.getAll({ sort: 'popularity', limit: 4 }).catch(() => ({ products: [] })),
      productAPI.getAll({ collection: 'Oversized Streetwear', limit: 4 }).catch(() => ({ products: [] })),
      productAPI.getAll({ collection: 'Limited Edition', limit: 4 }).catch(() => ({ products: [] })),
      productAPI.getAll({ category: 'Accessories', limit: 4 }).catch(() => ({ products: [] })),
      couponAPI.getOffers().catch(() => ({ offers: [] })),
    ]).then(([na, bs, men, over, lim, acc, off]) => {
      setNewArrivals(na.products || []);
      setBestSellers(bs.products || []);
      setMensProducts(men.products || []);
      setOversizedProducts(over.products || []);
      setLimitedProducts(lim.products || []);
      setAccessoriesProducts(acc.products || []);
      setOffers(off.offers || []);
    });
  }, []);

  const scrollHorizontalTrack = (dir) => {
    const el = horizontalTrackRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * 360, behavior: 'smooth' });
  };

  const handleCopyCoupon = (code) => {
    navigator.clipboard?.writeText(code);
    setCopiedCode(code);
    showToast(`Coupon ${code} copied to clipboard`);
    setTimeout(() => setCopiedCode(''), 2500);
  };

  const handleNewsletter = async (e) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setSubscribing(true);
    try {
      const res = await publicAPI.subscribeNewsletter(newsletterEmail);
      showToast(res.message);
      setNewsletterEmail('');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubscribing(false);
    }
  };

  const trendingCollections = [
    {
      title: 'NEW ARRIVALS',
      subtitle: 'Fresh FW26 menswear silhouettes',
      image: '/images/prod-men-oversized-tee.png',
      to: '/shop?collection=New%20Arrivals',
    },
    {
      title: '480 GSM HOODIES',
      subtitle: 'Heavyweight boxy fleece',
      image: '/images/prod-men-hoodie.png',
      to: '/shop?category=Hoodies',
    },
    {
      title: 'ATELIER JACKETS',
      subtitle: 'Numbered outerwear drops',
      image: '/images/prod-men-jacket.png',
      to: '/shop?category=Jackets',
    },
    {
      title: 'CARGO & PANTS',
      subtitle: 'Technical ripstop & pleats',
      image: '/images/prod-men-cargo.png',
      to: '/shop?category=Pants',
    },
    {
      title: 'ACCESSORIES',
      subtitle: 'Ballistic bags, caps & leather',
      image: '/images/prod-men-crossbody.png',
      to: '/shop?category=Accessories',
    },
    {
      title: 'SELVEDGE DENIM',
      subtitle: '13.5 oz vintage washes',
      image: '/images/prod-men-jeans.png',
      to: '/shop?category=Jeans',
    },
  ];

  const igGallery = [
    '/images/hero-model-1.png',
    '/images/prod-men-hoodie.png',
    '/images/prod-men-jacket.png',
    '/images/prod-men-cargo.png',
    '/images/prod-men-crossbody.png',
    '/images/hero-model-2.png',
  ];

  return (
    <div>
      <SEOHead
        title="Men’s Luxury Streetwear"
        description="ABIXO — International Men’s Streetwear & Lifestyle Fashion. Shop T-Shirts, Shirts, Jeans, Pants, Hoodies, Jackets, and Accessories."
      />

      {/* Cobalt Blue Editorial Hero */}
      <HeroSection />

      {/* 1. New Arrivals (Staggered Product Reveal) */}
      <section className="abixo-container py-16 sm:py-24">
        <SectionHeader
          eyebrow="// Drop 01 · Just Landed"
          title="New Arrivals"
          linkText="Shop New Arrivals"
          linkTo="/shop?collection=New%20Arrivals"
        />
        <StaggerGrid className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-7">
          {newArrivals.map((product) => (
            <StaggerItem key={product._id}>
              <ProductCard product={product} />
            </StaggerItem>
          ))}
        </StaggerGrid>
      </section>

      {/* 2. Trending Collections (Smooth Horizontal Scrolling Showcase) */}
      <section className="bg-[#F4F6FC] py-16 sm:py-24 border-y border-[#CBD2E6]/40">
        <div className="abixo-container">
          <SectionHeader
            eyebrow="// Curated Menswear Capsules"
            title="Trending Collections"
            linkText="Explore All"
            linkTo="/shop"
            extraRight={
              <div className="hidden sm:flex items-center gap-2">
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.08 }}
                  whileTap={{ scale: 0.92 }}
                  onClick={() => scrollHorizontalTrack(-1)}
                  aria-label="Scroll collections left"
                  className="w-10 h-10 rounded-full border border-[#090909]/25 bg-white text-[#090909] hover:bg-[#090909] hover:text-white flex items-center justify-center transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                </motion.button>
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.08 }}
                  whileTap={{ scale: 0.92 }}
                  onClick={() => scrollHorizontalTrack(1)}
                  aria-label="Scroll collections right"
                  className="w-10 h-10 rounded-full border border-[#090909]/25 bg-white text-[#090909] hover:bg-[#090909] hover:text-white flex items-center justify-center transition-colors"
                >
                  <ChevronRight className="w-4 h-4" />
                </motion.button>
              </div>
            }
          />

          <div
            ref={horizontalTrackRef}
            className="flex gap-5 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-4 [scrollbar-width:thin]"
          >
            {trendingCollections.map((col, idx) => (
              <motion.div
                key={col.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.6, delay: idx * 0.06, ease: LUXURY_EASE }}
                className="snap-start shrink-0 w-[76vw] sm:w-[44vw] lg:w-[24%]"
              >
                <Link
                  to={col.to}
                  className="group relative block aspect-[3/4] rounded-2xl bg-[#090909] overflow-hidden shadow-sm hover:shadow-2xl transition-all duration-500"
                >
                  <img
                    src={col.image}
                    alt={col.title}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#090909]/85 via-[#3652E1]/15 to-transparent flex flex-col justify-end p-6">
                    <p className="text-[10px] uppercase tracking-[0.22em] text-[#CBD2E6]">
                      {col.subtitle}
                    </p>
                    <h3 className="font-heading text-xl font-bold text-white uppercase tracking-wide mt-1">
                      {col.title}
                    </h3>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#3652E1] text-white px-4 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] mt-3 w-fit group-hover:bg-white group-hover:text-[#090909] transition-colors duration-300">
                      Shop Now <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Best Sellers */}
      <section className="abixo-container py-16 sm:py-24">
        <SectionHeader
          eyebrow="// Client Favorites"
          title="Best Sellers"
          linkText="View Best Sellers"
          linkTo="/shop?collection=Best%20Sellers"
        />
        <StaggerGrid className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-7">
          {bestSellers.map((product) => (
            <StaggerItem key={product._id}>
              <ProductCard product={product} />
            </StaggerItem>
          ))}
        </StaggerGrid>
      </section>

      {/* 4. Signature Menswear Categories */}
      <section className="abixo-container py-16 border-t border-[#CBD2E6]/40">
        <SectionHeader
          eyebrow="// Architectural Menswear"
          title="Shop By Category"
          linkText="View Full Catalog"
          linkTo="/shop"
        />
        <RevealBlock className="flex flex-wrap gap-2 mb-8">
          {MENS_CATEGORIES.map((cat) => (
            <Link
              key={cat}
              to={`/shop?category=${encodeURIComponent(cat)}`}
              className="rounded-full border border-[#CBD2E6] px-4 py-2 text-[11px] uppercase tracking-[0.14em] font-semibold hover:bg-[#3652E1] hover:text-white hover:border-[#3652E1] transition-all duration-300"
            >
              {cat}
            </Link>
          ))}
        </RevealBlock>
        <StaggerGrid className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-7">
          {mensProducts.map((product) => (
            <StaggerItem key={product._id}>
              <ProductCard product={product} />
            </StaggerItem>
          ))}
        </StaggerGrid>
      </section>

      {/* 5. Oversized Streetwear Feature (Parallax Editorial Banner) */}
      <section className="bg-[#F4F6FC] py-16 sm:py-24">
        <div className="abixo-container">
          <RevealBlock className="grid lg:grid-cols-12 gap-8 items-center mb-14 rounded-3xl bg-[#3652E1] text-white p-8 sm:p-12 overflow-hidden relative">
            <div className="lg:col-span-5 flex items-center justify-center">
              <ParallaxVisual
                offset={28}
                scaleRange={[1.08, 1]}
                className="rounded-2xl shadow-2xl h-72 sm:h-96 flex items-center justify-center"
              >
                <img
                  src="/images/hero-model-3.png"
                  alt="ABIXO Oversized Streetwear"
                  className="h-72 sm:h-96 w-auto object-contain"
                />
              </ParallaxVisual>
            </div>
            <div className="lg:col-span-7 space-y-5 relative z-10">
              <MaskedTextReveal>
                <p className="text-[11px] uppercase tracking-[0.26em] font-semibold text-white/80">
                  // Heavyweight Division · 280–480 GSM
                </p>
              </MaskedTextReveal>
              <MaskedTextReveal delay={0.08}>
                <h2 className="font-display text-3xl sm:text-5xl font-extrabold uppercase tracking-tight leading-none">
                  OVERSIZED STREETWEAR
                </h2>
              </MaskedTextReveal>
              <p className="text-sm sm:text-base text-white/90 leading-relaxed max-w-lg">
                Engineered with dropped shoulders, boxy American proportions, and custom-milled combed
                cotton jersey that holds its architectural silhouette wear after wear.
              </p>
              <Link
                to="/shop?collection=Oversized%20Streetwear"
                className="abixo-btn-white gap-2"
              >
                Shop Oversized Drop <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </RevealBlock>

          <StaggerGrid className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-7">
            {oversizedProducts.map((product) => (
              <StaggerItem key={product._id}>
                <ProductCard product={product} />
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </section>

      {/* 6. Accessories & Essentials */}
      {accessoriesProducts.length > 0 && (
        <section className="abixo-container py-16 sm:py-24">
          <SectionHeader
            eyebrow="// Hardware & Utility"
            title="Men’s Accessories"
            linkText="Shop Accessories"
            linkTo="/shop?category=Accessories"
          />
          <StaggerGrid className="grid grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-7">
            {accessoriesProducts.map((product) => (
              <StaggerItem key={product._id}>
                <ProductCard product={product} />
              </StaggerItem>
            ))}
          </StaggerGrid>
        </section>
      )}

      {/* 7. Limited Edition */}
      <section className="bg-[#090909] text-white py-16 sm:py-24">
        <div className="abixo-container">
          <SectionHeader
            eyebrow="// Small-Batch Atelier"
            title="Limited Edition"
            linkText="Shop Limited Drops"
            linkTo="/shop?collection=Limited%20Edition"
            dark
          />
          <StaggerGrid className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-7">
            {limitedProducts.map((product) => (
              <StaggerItem key={product._id}>
                <div className="bg-white rounded-2xl p-3">
                  <ProductCard product={product} />
                </div>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </section>

      {/* 8. Exclusive Offers */}
      <section className="abixo-container py-16 sm:py-20 border-b border-[#CBD2E6]/40">
        <SectionHeader
          eyebrow="// Private Client Privileges"
          title="Exclusive Offers"
          linkText="Shop With Code"
          linkTo="/shop"
        />
        <StaggerGrid className="grid md:grid-cols-3 gap-5">
          {offers.map((offer) => (
            <StaggerItem key={offer._id}>
              <div className="h-full rounded-2xl border border-[#CBD2E6] p-6 flex flex-col justify-between bg-[#F4F6FC] hover:border-[#3652E1] transition-colors duration-300">
                <div>
                  <span className="text-[10px] uppercase tracking-[0.22em] font-semibold text-[#3652E1]">
                    Promo Code
                  </span>
                  <h3 className="font-display text-2xl font-extrabold tracking-widest mt-1">
                    {offer.code}
                  </h3>
                  <p className="text-sm text-[#1A1C24] mt-2">{offer.description}</p>
                </div>
                <div className="mt-6 pt-4 border-t border-[#CBD2E6]/60 flex items-center justify-between">
                  <span className="text-[11px] uppercase tracking-[0.14em] text-[#1A1C24]/70">
                    Min Order ₹{offer.minOrderAmount}
                  </span>
                  <button
                    onClick={() => handleCopyCoupon(offer.code)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#090909] text-white px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] hover:bg-[#3652E1] transition-colors"
                  >
                    {copiedCode === offer.code ? (
                      <>
                        <Check className="w-3.5 h-3.5" /> Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" /> Copy Code
                      </>
                    )}
                  </button>
                </div>
              </div>
            </StaggerItem>
          ))}
        </StaggerGrid>
      </section>

      {/* 9. Brand Story (Parallax Visual Frame) */}
      <section className="abixo-container py-16 sm:py-24">
        <div className="grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5 aspect-[4/5] rounded-3xl abixo-hero-bg flex items-center justify-center p-8 overflow-hidden">
            <ParallaxVisual offset={24} scaleRange={[1.06, 1]} className="w-full h-full flex items-center justify-center">
              <img
                src="/images/hero-model-2.png"
                alt="ABIXO Brand Identity"
                className="h-full w-auto object-contain drop-shadow-2xl"
              />
            </ParallaxVisual>
          </div>
          <RevealBlock className="lg:col-span-7 lg:pl-10 space-y-6">
            <p className="text-[11px] uppercase tracking-[0.26em] font-semibold text-[#3652E1]">
              // The ABIXO Manifesto
            </p>
            <MaskedTextReveal>
              <h2 className="font-display text-3xl sm:text-5xl font-extrabold uppercase tracking-tight leading-tight">
                MORE THAN FASHION. IT’S AN IDENTITY.
              </h2>
            </MaskedTextReveal>
            <p className="text-base text-[#1A1C24] leading-relaxed max-w-2xl">
              ABIXO is an international men’s fashion label built for individuality, confidence, and
              modern street culture. Inspired by contemporary American menswear and global luxury
              movements, ABIXO unites heavyweight comfort, architectural simplicity, and bold expression.
            </p>
            <p className="text-xs uppercase tracking-[0.24em] font-semibold text-[#090909]">
              “WEAR CONFIDENCE. LIVE DIFFERENT.”
            </p>
            <Link to="/about" className="abixo-btn-primary gap-2">
              Read Our Story <ArrowRight className="w-4 h-4" />
            </Link>
          </RevealBlock>
        </div>
      </section>

      {/* 10. Customer Reviews */}
      <section className="bg-[#F4F6FC] py-16 sm:py-24 border-y border-[#CBD2E6]/40">
        <div className="abixo-container">
          <SectionHeader eyebrow="// Verified Community" title="Customer Reviews" />
          <StaggerGrid className="grid md:grid-cols-3 gap-6">
            {CUSTOMER_TESTIMONIALS.map((review) => (
              <StaggerItem key={review.name}>
                <motion.div
                  whileHover={{ y: -4 }}
                  transition={{ duration: 0.3, ease: LUXURY_EASE }}
                  className="h-full bg-white rounded-2xl border border-[#CBD2E6]/50 p-7 flex flex-col justify-between shadow-sm"
                >
                  <div>
                    <div className="flex items-center gap-1 mb-4">
                      {[...Array(5)].map((_, idx) => (
                        <Star key={idx} className="w-3.5 h-3.5 fill-[#3652E1] text-[#3652E1]" />
                      ))}
                    </div>
                    <p className="text-sm text-[#090909] leading-relaxed">“{review.quote}”</p>
                  </div>
                  <div className="mt-6 pt-4 border-t border-[#F4F6FC]">
                    <p className="text-xs font-semibold uppercase tracking-[0.18em]">{review.name}</p>
                    <p className="text-[11px] text-[#1A1C24]/70 mt-0.5">
                      {review.city} · {review.item}
                    </p>
                  </div>
                </motion.div>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </section>

      {/* 11. Instagram Fashion Gallery (Staggered Reveal) */}
      <section className="abixo-container py-16 sm:py-24">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <MaskedTextReveal>
              <p className="text-[10px] uppercase tracking-[0.26em] font-semibold text-[#3652E1] mb-2">
                // Styled Worldwide
              </p>
            </MaskedTextReveal>
            <MaskedTextReveal delay={0.08}>
              <h2 className="font-heading text-2xl sm:text-4xl font-bold uppercase tracking-tight">
                @ABIXO.OFFICIAL
              </h2>
            </MaskedTextReveal>
          </div>
          <a
            href="https://instagram.com"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-[#090909] px-5 py-2 text-xs font-semibold uppercase tracking-[0.18em] hover:bg-[#090909] hover:text-white transition-colors w-fit"
          >
            <Instagram className="w-3.5 h-3.5" /> Follow on Instagram
          </a>
        </div>
        <StaggerGrid stagger={0.07} className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {igGallery.map((img, i) => (
            <StaggerItem key={i}>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                className="group relative block aspect-square rounded-2xl bg-[#3652E1] overflow-hidden"
              >
                <img
                  src={img}
                  alt={`ABIXO Menswear Lookbook ${i + 1}`}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
                />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/35 transition-colors flex items-center justify-center">
                  <Instagram className="w-5 h-5 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              </a>
            </StaggerItem>
          ))}
        </StaggerGrid>
      </section>

      {/* 12. Newsletter Subscription */}
      <section className="abixo-hero-bg text-white py-16 sm:py-20">
        <RevealBlock className="abixo-container max-w-2xl text-center">
          <p className="text-[10px] uppercase tracking-[0.26em] text-white/80 font-semibold mb-3">
            // Early Access · Private Drops
          </p>
          <h2 className="font-display text-2xl sm:text-4xl font-extrabold uppercase tracking-tight">
            JOIN THE ABIXO LIST
          </h2>
          <p className="text-sm text-white/85 mt-3">
            Receive priority access to Limited Edition menswear capsules and 10% off your first order.
          </p>
          <form onSubmit={handleNewsletter} className="mt-7 flex flex-col sm:flex-row gap-3">
            <input
              type="email"
              required
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder="Enter your email address"
              className="flex-1 rounded-full bg-white/15 border border-white/30 focus:border-white px-6 py-3.5 text-sm text-white placeholder-white/65 focus:outline-none backdrop-blur-sm"
            />
            <button type="submit" disabled={subscribing} className="abixo-btn-primary">
              {subscribing ? 'Joining...' : 'Subscribe'}
            </button>
          </form>
        </RevealBlock>
      </section>
    </div>
  );
}
