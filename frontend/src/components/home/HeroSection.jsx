import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion';
import { Plus, Minus } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { productAPI } from '../../api/services';
import { formatPrice } from '../../utils/formatters';
import { LUXURY_EASE } from '../common/MotionPrimitives';

const HERO_LOOKS = [
  {
    id: 'look-1',
    topWord: 'ABIXO',
    accentWord: 'DROP 01',
    codeLine: '// ABIXO - CODED TO STAND OUT',
    quote: 'I don’t follow trends.\nI define my own style.',
    description:
      'ABIXO wasn’t built to blend in—it commands attention. Heavyweight 480 GSM fleece, precision street tailoring, and fearless masculine proportions.',
    image: '/images/hero-model-1.png',
    ringBg: '#FFFFFF',
    slug: 'noir-480gsm-boxy-loopback-hoodie',
    ctaLabel: 'Shop Piece',
  },
  {
    id: 'look-2',
    topWord: 'NOIR',
    accentWord: 'ATELIER',
    codeLine: '// VARSITY - BUILT FOR PRESENCE',
    quote: 'Every detail speaks.\nEvery silhouette commands.',
    description:
      'Structured Melton wool outerwear paired with ballistic nylon hardware and wide-leg utility cargos engineered for urban movement.',
    image: '/images/hero-model-2.png',
    ringBg: '#090909',
    slug: 'bronx-atelier-wool-varsity-jacket',
    ctaLabel: 'Shop Jacket',
  },
  {
    id: 'look-3',
    topWord: 'STREET',
    accentWord: 'HEAVY',
    codeLine: '// 280 GSM - PURE ARCHITECTURE',
    quote: 'Minimal lines.\nMaximum confidence.',
    description:
      'Combed organic cotton jersey with dropped shoulders and vintage-wash denim cut for effortless everyday wear.',
    image: '/images/hero-model-3.png',
    ringBg: '#F4F6FC',
    slug: 'apex-heavyweight-oversized-tee',
    ctaLabel: 'Shop Tee',
  },
  {
    id: 'look-4',
    topWord: 'URBAN',
    accentWord: 'UTILITY',
    codeLine: '// STEALTH - NEXT GEN GEAR',
    quote: 'Wear confidence.\nLive different.',
    description:
      'Technical cargo trousers, structured outerwear, and 1680D ballistic crossbody bags crafted for men who lead.',
    image: '/images/hero-model-4.png',
    ringBg: '#D8FF3E',
    slug: 'vanguard-technical-parachute-cargo',
    ctaLabel: 'Shop Cargo',
  },
];

export default function HeroSection() {
  const heroRef = useRef(null);
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [activeIndex, setActiveIndex] = useState(0);
  const [qty, setQty] = useState(1);
  const [catalogMap, setCatalogMap] = useState({});

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  // Smooth scroll-linked background zoom & foreground depth parallax
  const bgScale = useTransform(scrollYProgress, [0, 1], [1, 1.14]);
  const modelY = useTransform(scrollYProgress, [0, 1], [0, 48]);
  const copyY = useTransform(scrollYProgress, [0, 1], [0, -28]);

  useEffect(() => {
    productAPI
      .getAll({ limit: 20 })
      .then((res) => {
        const map = {};
        for (const p of res.products || []) {
          map[p.slug] = p;
        }
        setCatalogMap(map);
      })
      .catch(() => {});
  }, []);

  const current = HERO_LOOKS[activeIndex] || HERO_LOOKS[0];
  const featuredProduct = catalogMap[current.slug];

  const handleShopLook = () => {
    if (featuredProduct) {
      addToCart(featuredProduct, {
        size: featuredProduct.sizes?.[1] || featuredProduct.sizes?.[0] || 'L',
        color: featuredProduct.colors?.[0]?.name || 'Obsidian Black',
        quantity: qty,
      });
    } else {
      navigate('/shop');
    }
  };

  return (
    <motion.section
      ref={heroRef}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.7, ease: LUXURY_EASE }}
      className="relative w-full min-h-[calc(100vh-112px)] lg:h-[calc(100vh-112px)] lg:max-h-[820px] text-white overflow-hidden"
    >
      {/* Slowly zooming radial background canvas on scroll */}
      <motion.div
        style={{ scale: bgScale }}
        className="absolute inset-0 abixo-hero-bg will-change-transform"
        aria-hidden="true"
      />

      <div className="abixo-container relative h-full min-h-[600px] flex flex-col justify-between py-6 sm:py-8">
        {/* Top Left Quote & Featured Pill */}
        <motion.div
          style={{ y: copyY }}
          className="flex items-start justify-between relative z-20"
        >
          <div className="overflow-hidden">
            <motion.p
              key={`quote-${current.id}`}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.12, ease: LUXURY_EASE }}
              className="text-sm sm:text-lg font-light text-white/95 max-w-[260px] whitespace-pre-line leading-snug"
            >
              {current.quote}
            </motion.p>
          </div>

          {featuredProduct && (
            <motion.button
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.28, ease: LUXURY_EASE }}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => navigate(`/product/${featuredProduct.slug}`)}
              className="hidden sm:inline-flex items-center gap-2 rounded-full bg-white/15 border border-white/25 px-4 py-2 text-xs font-medium hover:bg-white hover:text-[#090909] transition-colors"
            >
              <span>{featuredProduct.name}</span>
              <span className="font-bold">· {formatPrice(featuredProduct.sellingPrice)}</span>
            </motion.button>
          )}
        </motion.div>

        {/* Center Stage: Text Reveal + Orbital Ring + Male Streetwear Figure */}
        <div className="relative flex-1 flex items-center justify-center my-4 lg:my-0 select-none">
          <div className="pointer-events-none absolute inset-x-0 top-[8%] sm:top-[6%] flex justify-center z-0 overflow-hidden">
            <motion.div
              key={`top-${current.id}`}
              initial={{ y: '85%', opacity: 0 }}
              animate={{ y: '0%', opacity: 1 }}
              transition={{ duration: 0.75, delay: 0.08, ease: LUXURY_EASE }}
            >
              <span className="font-heading font-bold uppercase text-[21vw] sm:text-[18vw] lg:text-[190px] leading-none tracking-[0.04em] text-white/95 block">
                {current.topWord}
              </span>
            </motion.div>
          </div>

          <div
            className="pointer-events-none absolute left-2 sm:left-[12%] bottom-[16%] sm:bottom-[14%] z-20 overflow-hidden"
            style={{ fontFamily: "'Chakra Petch', 'Space Grotesk', sans-serif" }}
          >
            <motion.div
              key={`acc-${current.id}`}
              initial={{ y: '95%', opacity: 0 }}
              animate={{ y: '0%', opacity: 1 }}
              transition={{ duration: 0.75, delay: 0.2, ease: LUXURY_EASE }}
            >
              <span className="font-bold uppercase text-[14vw] sm:text-[11vw] lg:text-[116px] leading-none tracking-tight text-white drop-shadow-[0_10px_28px_rgba(9,9,9,0.28)] block">
                {current.accentWord}
              </span>
            </motion.div>
          </div>

          <motion.svg
            viewBox="0 0 900 320"
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 0.85, scale: 1 }}
            transition={{ duration: 0.9, delay: 0.18, ease: LUXURY_EASE }}
            className="pointer-events-none absolute w-[110%] max-w-[920px] bottom-[8%] z-10"
            aria-hidden="true"
          >
            <ellipse
              cx="450"
              cy="160"
              rx="410"
              ry="82"
              transform="rotate(-9 450 160)"
              fill="none"
              stroke="#090909"
              strokeWidth="1.6"
            />
            <circle cx="660" cy="188" r="15" fill="#090909" />
          </motion.svg>

          <AnimatePresence mode="wait">
            <motion.div
              key={current.image}
              style={{ y: modelY }}
              initial={{ opacity: 0, y: 26, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -14, scale: 0.97 }}
              transition={{ duration: 0.55, ease: LUXURY_EASE }}
              className="relative z-10 flex items-center justify-center will-change-transform"
            >
              <motion.img
                src={current.image}
                alt={`ABIXO ${current.topWord} Male Lookbook`}
                animate={{ y: [0, -6, 0] }}
                transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
                className="h-[350px] sm:h-[420px] lg:h-[470px] w-auto object-contain drop-shadow-[0_24px_40px_rgba(9,16,56,0.45)]"
              />
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Bottom Row: Heading Fade-Up & Delayed Staggered CTA Slide-In */}
        <div className="relative z-20 flex flex-col lg:flex-row lg:items-end justify-between gap-8 pt-2">
          <div className="max-w-sm space-y-2">
            <div className="overflow-hidden">
              <motion.h1
                key={`code-${current.id}`}
                initial={{ y: '100%', opacity: 0 }}
                animate={{ y: '0%', opacity: 1 }}
                transition={{ duration: 0.65, delay: 0.24, ease: LUXURY_EASE }}
                className="text-lg sm:text-2xl font-bold uppercase tracking-wider text-white"
                style={{ fontFamily: "'Chakra Petch', 'Space Grotesk', sans-serif" }}
              >
                {current.codeLine}
              </motion.h1>
            </div>
            <motion.p
              key={`desc-${current.id}`}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.34, ease: LUXURY_EASE }}
              className="text-xs sm:text-[13px] text-white/85 leading-relaxed"
            >
              {current.description}
            </motion.p>
          </div>

          {/* Staggered CTA Slide-In */}
          <motion.div
            initial={{ opacity: 0, x: 32 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.65, delay: 0.38, ease: LUXURY_EASE }}
            className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end gap-4"
          >
            <div className="flex items-center gap-3">
              {HERO_LOOKS.map((look, idx) => {
                const active = idx === activeIndex;
                return (
                  <motion.button
                    key={look.id}
                    type="button"
                    whileHover={{ scale: 1.08 }}
                    whileTap={{ scale: 0.94 }}
                    onClick={() => setActiveIndex(idx)}
                    aria-label={`Select look ${idx + 1}: ${look.topWord}`}
                    className={`relative rounded-full overflow-hidden transition-all duration-300 ${
                      active
                        ? 'w-16 h-16 ring-4 ring-white shadow-xl'
                        : 'w-12 h-12 opacity-85 hover:opacity-100 ring-2 ring-white/40'
                    }`}
                    style={{ backgroundColor: look.ringBg }}
                  >
                    <img
                      src={look.image}
                      alt={look.topWord}
                      className="w-full h-full object-cover object-top scale-125"
                    />
                  </motion.button>
                );
              })}
            </div>

            <div className="flex items-center gap-3">
              <div className="inline-flex items-center rounded-full border border-white/35 bg-white/10 backdrop-blur-sm px-2 py-1.5">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="w-7 h-7 rounded-full flex items-center justify-center hover:bg-white/20 transition-colors"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="px-3.5 text-sm font-semibold">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => q + 1)}
                  className="w-7 h-7 rounded-full flex items-center justify-center hover:bg-white/20 transition-colors"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <motion.button
                type="button"
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                onClick={handleShopLook}
                className="rounded-full bg-[#090909] text-white px-7 py-3 text-xs font-semibold tracking-wider hover:bg-white hover:text-[#090909] transition-colors duration-300 shadow-xl"
              >
                {current.ctaLabel}
              </motion.button>
            </div>
          </motion.div>
        </div>
      </div>
    </motion.section>
  );
}
