import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Plus, Minus } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { productAPI } from '../../api/services';
import { formatPrice } from '../../utils/formatters';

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
    const navigate = useNavigate();
    const { addToCart } = useCart();
    const [activeIndex, setActiveIndex] = useState(0);
    const [qty, setQty] = useState(1);
    const [catalogMap, setCatalogMap] = useState({});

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
            .catch(() => { });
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
        <section className="relative w-full min-h-[calc(100vh-112px)] lg:h-[calc(100vh-112px)] lg:max-h-[820px] abixo-hero-bg text-white overflow-hidden">
            <div className="abixo-container relative h-full min-h-[600px] flex flex-col justify-between py-6 sm:py-8">
                {/* Top Left Quote */}
                <div className="flex items-start justify-between relative z-20">
                    <motion.p
                        key={`quote-${current.id}`}
                        initial={{ opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-sm sm:text-lg font-light text-white/95 max-w-[260px] whitespace-pre-line leading-snug"
                    >
                        {current.quote}
                    </motion.p>

                    {featuredProduct && (
                        <button
                            onClick={() => navigate(`/product/${featuredProduct.slug}`)}
                            className="hidden sm:inline-flex items-center gap-2 rounded-full bg-white/15 border border-white/25 px-4 py-2 text-xs font-medium hover:bg-white hover:text-[#090909] transition-colors"
                        >
                            <span>{featuredProduct.name}</span>
                            <span className="font-bold">· {formatPrice(featuredProduct.sellingPrice)}</span>
                        </button>
                    )}
                </div>

                {/* Center Stage: Giant Display Typography + Orbital Ring + Male Streetwear Figure */}
                <div className="relative flex-1 flex items-center justify-center my-4 lg:my-0 select-none">
                    {/* Upper giant background text */}
                    <motion.div
                        key={`top-${current.id}`}
                        initial={{ opacity: 0, scale: 0.96 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.45 }}
                        className="pointer-events-none absolute inset-x-0 top-[8%] sm:top-[6%] flex justify-center z-0"
                    >
                        <span className="font-heading font-bold uppercase text-[21vw] sm:text-[18vw] lg:text-[190px] leading-none tracking-[0.04em] text-white/95">
                            {current.topWord}
                        </span>
                    </motion.div>

                    {/* Lower overlapping display text */}
                    <motion.div
                        key={`acc-${current.id}`}
                        initial={{ opacity: 0, x: -16 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.45, delay: 0.05 }}
                        className="pointer-events-none absolute left-2 sm:left-[12%] bottom-[16%] sm:bottom-[14%] z-20"
                        style={{ fontFamily: "'Chakra Petch', 'Space Grotesk', sans-serif" }}
                    >
                        <span className="font-bold uppercase text-[14vw] sm:text-[11vw] lg:text-[116px] leading-none tracking-tight text-white drop-shadow-[0_10px_28px_rgba(9,9,9,0.28)]">
                            {current.accentWord}
                        </span>
                    </motion.div>

                    {/* Diagonal Orbital Ellipse & Black Planet Dot (matching reference) */}
                    <svg
                        viewBox="0 0 900 320"
                        className="pointer-events-none absolute w-[110%] max-w-[920px] bottom-[8%] z-10 opacity-85"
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
                    </svg>

                    {/* Centered Real Male Streetwear Figure with Subtle Dance Motion */}
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={current.image}
                            initial={{ opacity: 0, y: 18, scale: 0.96 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: -12, scale: 0.98 }}
                            transition={{ duration: 0.4 }}
                            className="relative z-10 flex items-center justify-center"
                        >
                            <motion.img
                                src={current.image}
                                alt={`ABIXO ${current.topWord} Male Lookbook`}
                                animate={
                                    activeIndex === 0
                                        ? { y: [0, -10, 0], rotate: [-1.2, 1.4, -1.2] }
                                        : { y: [0, -4, 0] }
                                }
                                transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
                                className={
                                    activeIndex === 0
                                        ? 'h-[350px] sm:h-[420px] lg:h-[465px] w-auto object-contain drop-shadow-[0_24px_40px_rgba(9,16,56,0.45)]'
                                        : 'h-[330px] sm:h-[390px] lg:h-[430px] w-[260px] sm:w-[310px] object-cover rounded-[28px] border-4 border-white/85 shadow-[0_24px_48px_rgba(9,16,56,0.5)]'
                                }
                            />
                        </motion.div>
                    </AnimatePresence>
                </div>

                {/* Bottom Row: Editorial Tagline (Left) + 4 Look Avatars & Quantity/Shop Pill (Right) */}
                <div className="relative z-20 flex flex-col lg:flex-row lg:items-end justify-between gap-8 pt-2">
                    {/* Bottom Left */}
                    <div className="max-w-sm space-y-2">
                        <h1
                            className="text-lg sm:text-2xl font-bold uppercase tracking-wider text-white"
                            style={{ fontFamily: "'Chakra Petch', 'Space Grotesk', sans-serif" }}
                        >
                            {current.codeLine}
                        </h1>
                        <p className="text-xs sm:text-[13px] text-white/85 leading-relaxed">
                            {current.description}
                        </p>
                    </div>

                    {/* Bottom Right: 4 Circular Look Switchers + Qty Pill + Black Shop Pill */}
                    <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end gap-4">
                        <div className="flex items-center gap-3">
                            {HERO_LOOKS.map((look, idx) => {
                                const active = idx === activeIndex;
                                return (
                                    <button
                                        key={look.id}
                                        type="button"
                                        onClick={() => setActiveIndex(idx)}
                                        aria-label={`Select look ${idx + 1}: ${look.topWord}`}
                                        className={`relative rounded-full overflow-hidden transition-all duration-300 ${active
                                                ? 'w-16 h-16 ring-4 ring-white scale-105 shadow-xl'
                                                : 'w-12 h-12 opacity-85 hover:opacity-100 hover:scale-105 ring-2 ring-white/40'
                                            }`}
                                        style={{ backgroundColor: look.ringBg }}
                                    >
                                        <img
                                            src={look.image}
                                            alt={look.topWord}
                                            className="w-full h-full object-cover object-top scale-125"
                                        />
                                    </button>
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

                            <button
                                type="button"
                                onClick={handleShopLook}
                                className="rounded-full bg-[#090909] text-white px-7 py-3 text-xs font-semibold tracking-wider hover:bg-white hover:text-[#090909] transition-all duration-300 shadow-xl"
                            >
                                {current.ctaLabel}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
