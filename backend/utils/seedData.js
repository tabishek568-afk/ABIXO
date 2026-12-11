import User from '../models/User.js';
import Product from '../models/Product.js';
import Coupon from '../models/Coupon.js';
import Banner from '../models/Banner.js';
import Order from '../models/Order.js';
import Review from '../models/Review.js';

function makeVariants(colors, sizes, defaultStock = 14) {
  const variants = [];
  for (const color of colors) {
    for (const size of sizes) {
      variants.push({
        color: color.name,
        size,
        stock: defaultStock,
      });
    }
  }
  return variants;
}

const ACCESSORIES_SEED = [
  {
    name: 'ABIXO Structured Melton Cap',
    slug: 'abixo-structured-melton-cap',
    sku: 'ABX-M-ACC-011',
    description:
      'Six-panel architectural dad cap tailored in brushed Melton wool-cotton blend with matte gunmetal buckle and tonal embroidered crest.',
    fabricDetails: '60% Melton Wool, 40% Organic Cotton Twill',
    fitDetails: 'One Size · Adjustable Matte Metal Strap.',
    gender: 'men',
    category: 'Accessories',
    collections: ['New Arrivals', 'Best Sellers', 'Trending'],
    originalPrice: 1699,
    sellingPrice: 1299,
    images: [{ url: '/images/prod-men-cap.png', alt: 'ABIXO Structured Melton Cap' }],
    colors: [
      { name: 'Obsidian Black', hex: '#090909' },
      { name: 'Charcoal', hex: '#242424' },
    ],
    sizes: ['ONE SIZE'],
    isNewArrival: true,
    isBestSeller: true,
    isTrending: true,
    popularityScore: 215,
    rating: 4.9,
    numReviews: 1,
  },
  {
    name: 'Stealth Ballistic Crossbody Bag',
    slug: 'stealth-ballistic-crossbody-bag',
    sku: 'ABX-M-ACC-012',
    description:
      'Minimalist water-repellent 1680D ballistic nylon crossbody utility bag with concealed waterproof zippers and matte aluminum hardware.',
    fabricDetails: '100% 1680D Ballistic Cordura Nylon · YKK AquaGuard',
    fitDetails: '2.5L Capacity · Adjustable Webbing Strap.',
    gender: 'men',
    category: 'Accessories',
    collections: ['New Arrivals', 'Limited Edition', 'Oversized Streetwear'],
    originalPrice: 3499,
    sellingPrice: 2799,
    images: [{ url: '/images/prod-men-crossbody.png', alt: 'Stealth Ballistic Crossbody Bag' }],
    colors: [{ name: 'Obsidian Black', hex: '#090909' }],
    sizes: ['ONE SIZE'],
    isNewArrival: true,
    isLimitedEdition: true,
    isFeatured: true,
    popularityScore: 228,
    rating: 5.0,
    numReviews: 1,
  },
  {
    name: 'Atelier Matte Hardware Leather Belt',
    slug: 'atelier-matte-hardware-leather-belt',
    sku: 'ABX-M-ACC-013',
    description:
      'Full-grain vegetable-tanned leather belt anchored by a custom brushed-obsidian rectangular buckle for tailored trousers and denim.',
    fabricDetails: '100% Full-Grain Italian Leather · Zinc Alloy Buckle',
    fitDetails: '32mm Width · Precision Fit.',
    gender: 'men',
    category: 'Accessories',
    collections: ['Best Sellers', 'Trending'],
    originalPrice: 2499,
    sellingPrice: 1999,
    images: [{ url: '/images/prod-men-belt.png', alt: 'Atelier Matte Hardware Leather Belt' }],
    colors: [{ name: 'Obsidian Black', hex: '#090909' }],
    sizes: ['M', 'L', 'XL'],
    isBestSeller: true,
    isTrending: true,
    popularityScore: 185,
    rating: 4.8,
    numReviews: 1,
  },
];

export async function ensureMenswearCatalog() {
  // Remove any legacy women's products or female banners without touching other DB records
  const removedWomen = await Product.deleteMany({ gender: 'women' });
  const removedBanners = await Banner.deleteMany({
    $or: [{ ctaLink: /women/i }, { secondaryCtaLink: /women/i }, { title: /women/i }],
  });

  if (removedWomen.deletedCount > 0 || removedBanners.deletedCount > 0) {
    console.log(
      `[ABIXO MIGRATION] Removed ${removedWomen.deletedCount} women products & ${removedBanners.deletedCount} women banners.`
    );
  }

  // Ensure new Men's Accessories exist in an existing DB
  for (const acc of ACCESSORIES_SEED) {
    const exists = await Product.findOne({ slug: acc.slug });
    if (!exists) {
      await Product.create({
        ...acc,
        variants: makeVariants(acc.colors, acc.sizes, 16),
      });
    }
  }
}

export async function seedDatabaseIfEmpty() {
  const productCount = await Product.countDocuments();
  if (productCount > 0) {
    await ensureMenswearCatalog();
    return;
  }

  console.log('[ABIXO SEED] Populating Men’s ABIXO catalog, banners, coupons, and demo accounts...');

  const admin = await User.create({
    name: 'ABIXO Creative Director',
    email: 'admin@abixo.com',
    password: 'Admin@12345',
    phone: '+91 98200 11000',
    role: 'admin',
  });

  const customer = await User.create({
    name: 'Aarav Mehta',
    email: 'customer@abixo.com',
    password: 'User@12345',
    phone: '+91 98765 43210',
    role: 'customer',
    addresses: [
      {
        label: 'Home',
        fullName: 'Aarav Mehta',
        phone: '+91 98765 43210',
        addressLine: '402 Horizon Crest, Linking Road, Bandra West',
        city: 'Mumbai',
        state: 'Maharashtra',
        country: 'India',
        pincode: '400050',
        isDefault: true,
      },
    ],
  });

  const productsSeed = [
    {
      name: 'Apex Heavyweight Oversized Tee',
      slug: 'apex-heavyweight-oversized-tee',
      sku: 'ABX-M-OST-001',
      description:
        'Engineered from 280 GSM combed American organic cotton with a dropped shoulder silhouette, thick ribbed collar, and enzyme-washed matte finish.',
      fabricDetails: '100% Heavyweight Combed Cotton · 280 GSM · Enzyme Pre-Shrunk',
      fitDetails: 'Relaxed Boxy Oversized Fit. True to streetwear sizing.',
      gender: 'men',
      category: 'Oversized T-Shirts',
      collections: ['New Arrivals', 'Best Sellers', 'Oversized Streetwear', 'Trending'],
      originalPrice: 2499,
      sellingPrice: 1799,
      images: [
        { url: '/images/prod-men-oversized-tee.png', alt: 'Apex Heavyweight Oversized Tee Front' },
        { url: '/images/prod-men-hoodie.png', alt: 'Apex Heavyweight Oversized Tee Styled' },
      ],
      colors: [
        { name: 'Obsidian Black', hex: '#090909' },
        { name: 'Off White', hex: '#F5F4F0' },
        { name: 'Charcoal', hex: '#242424' },
      ],
      sizes: ['S', 'M', 'L', 'XL', 'XXL'],
      isNewArrival: true,
      isBestSeller: true,
      isTrending: true,
      isFeatured: true,
      popularityScore: 240,
      rating: 4.9,
      numReviews: 2,
    },
    {
      name: 'Monolith Essential Crew Tee',
      slug: 'monolith-essential-crew-tee',
      sku: 'ABX-M-RT-002',
      description:
        'Clean architectural regular-fit crew t-shirt crafted from long-staple Supima cotton with subtle tonal seam stitching for everyday layering.',
      fabricDetails: '100% Supima Cotton · 220 GSM · Breathable Interlock',
      fitDetails: 'Tailored Regular Fit. Model is 6\'0" wearing M.',
      gender: 'men',
      category: 'Regular T-Shirts',
      collections: ['Best Sellers', 'Sale'],
      originalPrice: 1699,
      sellingPrice: 1299,
      images: [
        { url: '/images/prod-men-regular-tee.png', alt: 'Monolith Essential Crew Tee' },
        { url: '/images/prod-men-oversized-tee.png', alt: 'Monolith Essential Crew Tee Detail' },
      ],
      colors: [
        { name: 'Pure White', hex: '#FFFFFF' },
        { name: 'Obsidian Black', hex: '#090909' },
        { name: 'Silver Slate', hex: '#BFC0C0' },
      ],
      sizes: ['S', 'M', 'L', 'XL'],
      isBestSeller: true,
      popularityScore: 195,
      rating: 4.7,
      numReviews: 1,
    },
    {
      name: 'Soho Brushed Twill Overshirt',
      slug: 'soho-brushed-twill-overshirt',
      sku: 'ABX-M-CS-003',
      description:
        'Structured casual shirt cut in brushed cotton twill with concealed horn buttons and twin utility chest pockets. Built to layer over tees.',
      fabricDetails: '100% Brushed Cotton Twill · 310 GSM',
      fitDetails: 'Relaxed Layering Fit.',
      gender: 'men',
      category: 'Casual Shirts',
      collections: ['New Arrivals', 'Trending'],
      originalPrice: 3999,
      sellingPrice: 2999,
      images: [{ url: '/images/prod-men-casual-shirt.png', alt: 'Soho Brushed Twill Overshirt' }],
      colors: [
        { name: 'Charcoal', hex: '#242424' },
        { name: 'Off White', hex: '#F5F4F0' },
      ],
      sizes: ['S', 'M', 'L', 'XL'],
      isNewArrival: true,
      isTrending: true,
      popularityScore: 170,
      rating: 4.8,
      numReviews: 1,
    },
    {
      name: 'Fifth Ave Architectural Dress Shirt',
      slug: 'fifth-ave-architectural-dress-shirt',
      sku: 'ABX-M-FS-004',
      description:
        'Crisp high-density poplin formal shirt featuring a hidden placket, sharp minimalist collar, and effortless wrinkle-resistant finish.',
      fabricDetails: '97% Egyptian Cotton, 3% Elastane · High-Density Poplin',
      fitDetails: 'Modern Slim-Tailored Fit.',
      gender: 'men',
      category: 'Formal Shirts',
      collections: ['Best Sellers'],
      originalPrice: 3499,
      sellingPrice: 2799,
      images: [{ url: '/images/prod-men-formal-shirt.png', alt: 'Fifth Ave Architectural Dress Shirt' }],
      colors: [
        { name: 'Obsidian Black', hex: '#090909' },
        { name: 'Pure White', hex: '#FFFFFF' },
      ],
      sizes: ['S', 'M', 'L', 'XL'],
      isBestSeller: true,
      popularityScore: 150,
      rating: 4.8,
      numReviews: 1,
    },
    {
      name: 'Cortland Knit Textured Polo',
      slug: 'cortland-knit-textured-polo',
      sku: 'ABX-M-PL-005',
      description:
        'Elevated open-collar knit polo crafted with breathable pique-rib geometry inspired by heritage East Coast luxury sportswear.',
      fabricDetails: '85% Combed Cotton, 15% Silk-Touch Viscose Knit',
      fitDetails: 'Relaxed Modern Fit.',
      gender: 'men',
      category: 'Polo T-Shirts',
      collections: ['New Arrivals', 'Limited Edition'],
      originalPrice: 2999,
      sellingPrice: 2399,
      images: [{ url: '/images/prod-men-polo.png', alt: 'Cortland Knit Textured Polo' }],
      colors: [
        { name: 'Off White', hex: '#F5F4F0' },
        { name: 'Obsidian Black', hex: '#090909' },
      ],
      sizes: ['S', 'M', 'L', 'XL'],
      isNewArrival: true,
      isLimitedEdition: true,
      popularityScore: 160,
      rating: 4.9,
      numReviews: 1,
    },
    {
      name: 'Mercer Vintage Wash Relaxed Denim',
      slug: 'mercer-vintage-wash-relaxed-denim',
      sku: 'ABX-M-JN-006',
      description:
        '13.5 oz Japanese-inspired selvedge-feel denim in a washed charcoal fade, finished with custom matte gunmetal ABIXO hardware.',
      fabricDetails: '100% Rigid Cotton Denim · 13.5 oz',
      fitDetails: 'Relaxed Straight Leg with subtle stack.',
      gender: 'men',
      category: 'Jeans',
      collections: ['Best Sellers', 'Trending', 'Sale'],
      originalPrice: 4499,
      sellingPrice: 3499,
      images: [{ url: '/images/prod-men-jeans.png', alt: 'Mercer Vintage Wash Relaxed Denim' }],
      colors: [
        { name: 'Washed Charcoal', hex: '#242424' },
        { name: 'Obsidian Black', hex: '#090909' },
      ],
      sizes: ['S', 'M', 'L', 'XL'],
      isBestSeller: true,
      isTrending: true,
      popularityScore: 210,
      rating: 4.9,
      numReviews: 1,
    },
    {
      name: 'Vanguard Technical Parachute Cargo',
      slug: 'vanguard-technical-parachute-cargo',
      sku: 'ABX-M-CG-007',
      description:
        'Multi-pocket wide-leg streetwear cargo pants built from water-repellent ripstop cotton nylon with articulated knees and adjustable hem toggles.',
      fabricDetails: '70% Cotton, 30% Technical Ripstop Nylon',
      fitDetails: 'Wide-Leg Streetwear Fit.',
      gender: 'men',
      category: 'Cargo Pants',
      collections: ['New Arrivals', 'Best Sellers', 'Oversized Streetwear', 'Trending'],
      originalPrice: 4299,
      sellingPrice: 3299,
      images: [{ url: '/images/prod-men-cargo.png', alt: 'Vanguard Technical Parachute Cargo' }],
      colors: [
        { name: 'Obsidian Black', hex: '#090909' },
        { name: 'Charcoal', hex: '#242424' },
      ],
      sizes: ['S', 'M', 'L', 'XL'],
      isNewArrival: true,
      isBestSeller: true,
      isTrending: true,
      isFeatured: true,
      popularityScore: 235,
      rating: 4.9,
      numReviews: 1,
    },
    {
      name: 'Madison Double-Pleated Formal Trousers',
      slug: 'madison-double-pleated-formal-trousers',
      sku: 'ABX-M-FP-008',
      description:
        'Tailored wide-taper formal pants with crisp double pleats, concealed hook-and-bar closure, and fluid drape for sharp evening styling.',
      fabricDetails: '68% Polyester, 29% Viscose, 3% Elastane Suiting',
      fitDetails: 'Relaxed Tailored Taper.',
      gender: 'men',
      category: 'Formal Pants',
      collections: ['Trending'],
      originalPrice: 3799,
      sellingPrice: 2899,
      images: [{ url: '/images/prod-men-formal-pants.png', alt: 'Madison Double-Pleated Formal Trousers' }],
      colors: [
        { name: 'Charcoal', hex: '#242424' },
        { name: 'Obsidian Black', hex: '#090909' },
      ],
      sizes: ['S', 'M', 'L', 'XL'],
      isTrending: true,
      popularityScore: 145,
      rating: 4.8,
      numReviews: 1,
    },
    {
      name: 'Noir 480GSM Boxy Loopback Hoodie',
      slug: 'noir-480gsm-boxy-loopback-hoodie',
      sku: 'ABX-M-HD-009',
      description:
        'Signature ABIXO heavyweight 480 GSM French Terry hoodie featuring a double-layered structured hood, no drawcords, and drop-shoulder boxy drape.',
      fabricDetails: '100% Heavyweight Loopback Cotton · 480 GSM',
      fitDetails: 'Oversized Boxy Streetwear Fit.',
      gender: 'men',
      category: 'Hoodies',
      collections: ['New Arrivals', 'Best Sellers', 'Oversized Streetwear', 'Limited Edition'],
      originalPrice: 4999,
      sellingPrice: 3899,
      images: [{ url: '/images/prod-men-hoodie.png', alt: 'Noir 480GSM Boxy Loopback Hoodie' }],
      colors: [
        { name: 'Off White', hex: '#F5F4F0' },
        { name: 'Obsidian Black', hex: '#090909' },
        { name: 'Charcoal', hex: '#242424' },
      ],
      sizes: ['S', 'M', 'L', 'XL', 'XXL'],
      isNewArrival: true,
      isBestSeller: true,
      isLimitedEdition: true,
      isFeatured: true,
      popularityScore: 260,
      rating: 5.0,
      numReviews: 2,
    },
    {
      name: 'Bronx Atelier Wool Varsity Jacket',
      slug: 'bronx-atelier-wool-varsity-jacket',
      sku: 'ABX-M-JK-010',
      description:
        'Limited-edition American heritage bomber crafted in Melton wool blend with matte tonal vegan-leather sleeves and quilted satin lining.',
      fabricDetails: '75% Melton Wool Blend, 25% Matte PU Sleeves · Satin Lined',
      fitDetails: 'Cropped Boxy Outerwear Fit.',
      gender: 'men',
      category: 'Jackets',
      collections: ['Limited Edition', 'New Arrivals', 'Best Sellers'],
      originalPrice: 8999,
      sellingPrice: 6999,
      images: [{ url: '/images/prod-men-jacket.png', alt: 'Bronx Atelier Wool Varsity Jacket' }],
      colors: [
        { name: 'Obsidian Black', hex: '#090909' },
        { name: 'Charcoal', hex: '#242424' },
      ],
      sizes: ['S', 'M', 'L', 'XL'],
      isNewArrival: true,
      isBestSeller: true,
      isLimitedEdition: true,
      isFeatured: true,
      popularityScore: 250,
      rating: 4.9,
      numReviews: 1,
    },
    ...ACCESSORIES_SEED,
  ];

  const createdProducts = [];
  for (const p of productsSeed) {
    const product = await Product.create({
      ...p,
      variants: makeVariants(p.colors, p.sizes, 14),
    });
    createdProducts.push(product);
  }

  for (const prod of createdProducts.slice(0, 6)) {
    await Review.create({
      product: prod._id,
      user: customer._id,
      userName: 'Aarav Mehta',
      rating: 5,
      title: 'Heavyweight luxury feel',
      comment: `The fabric weight and structured drape on the ${prod.name} rivals top international menswear labels. Zero shrinkage after wash.`,
      verifiedPurchase: true,
    });
  }

  await Banner.insertMany([
    {
      title: 'DEFINE YOUR OWN STYLE.',
      subtitle: 'Discover the next generation of everyday menswear & luxury streetwear.',
      tagline: 'ABIXO MENSWEAR · FW26 INTERNATIONAL DROP',
      image: '/images/hero-1.png',
      ctaText: 'SHOP NEW ARRIVALS',
      ctaLink: '/shop?collection=New%20Arrivals',
      secondaryCtaText: 'EXPLORE COLLECTION',
      secondaryCtaLink: '/shop',
      placement: 'hero',
      order: 1,
      isActive: true,
    },
    {
      title: 'WEAR CONFIDENCE. LIVE DIFFERENT.',
      subtitle: '480 GSM heavyweight hoodies, boxy tees & architectural cargo pants.',
      tagline: 'OVERSIZED STREETWEAR CAPSULE',
      image: '/images/hero-2.png',
      ctaText: 'SHOP HOODIES',
      ctaLink: '/shop?category=Hoodies',
      secondaryCtaText: 'SHOP T-SHIRTS',
      secondaryCtaLink: '/shop?category=T-Shirts',
      placement: 'hero',
      order: 2,
      isActive: true,
    },
    {
      title: 'ARCHITECTURAL OUTERWEAR & GEAR.',
      subtitle: 'Melton wool varsity jackets, ballistic bags, and precision men’s tailoring.',
      tagline: 'MENSWEAR ATELIER · CAPSULE 03',
      image: '/images/hero-3.png',
      ctaText: 'SHOP JACKETS',
      ctaLink: '/shop?category=Jackets',
      secondaryCtaText: 'SHOP ACCESSORIES',
      secondaryCtaLink: '/shop?category=Accessories',
      placement: 'hero',
      order: 3,
      isActive: true,
    },
  ]);

  const futureDate = new Date();
  futureDate.setFullYear(futureDate.getFullYear() + 1);

  await Coupon.insertMany([
    {
      code: 'ABIXO10',
      description: '10% off your entire order (Welcome Offer)',
      discountType: 'percentage',
      discountValue: 10,
      minOrderAmount: 999,
      maxDiscountAmount: 1500,
      expiresAt: futureDate,
      isActive: true,
    },
    {
      code: 'STREET20',
      description: '20% off orders above ₹3,999',
      discountType: 'percentage',
      discountValue: 20,
      minOrderAmount: 3999,
      maxDiscountAmount: 2500,
      expiresAt: futureDate,
      isActive: true,
    },
    {
      code: 'FLAT500',
      description: 'Flat ₹500 off on Limited Edition & Outerwear',
      discountType: 'flat',
      discountValue: 500,
      minOrderAmount: 2499,
      maxDiscountAmount: 500,
      expiresAt: futureDate,
      isActive: true,
    },
  ]);

  const now = new Date();
  const yesterday = new Date(now.getTime() - 86400000);
  const threeDaysAgo = new Date(now.getTime() - 3 * 86400000);

  await Order.insertMany([
    {
      orderId: 'ABX-20261206-1042',
      user: customer._id,
      customerInfo: {
        fullName: customer.name,
        email: customer.email,
        phone: customer.phone,
      },
      shippingAddress: {
        addressLine: '402 Horizon Crest, Linking Road, Bandra West',
        city: 'Mumbai',
        state: 'Maharashtra',
        country: 'India',
        pincode: '400050',
      },
      items: [
        {
          product: createdProducts[8]._id,
          name: createdProducts[8].name,
          slug: createdProducts[8].slug,
          image: createdProducts[8].images[0].url,
          size: 'L',
          color: 'Off White',
          quantity: 1,
          price: createdProducts[8].sellingPrice,
        },
        {
          product: createdProducts[0]._id,
          name: createdProducts[0].name,
          slug: createdProducts[0].slug,
          image: createdProducts[0].images[0].url,
          size: 'L',
          color: 'Obsidian Black',
          quantity: 1,
          price: createdProducts[0].sellingPrice,
        },
      ],
      subtotal: 5698,
      discountAmount: 570,
      couponCode: 'ABIXO10',
      shippingCharge: 0,
      totalAmount: 5128,
      paymentMethod: 'UPI',
      paymentStatus: 'Paid',
      orderStatus: 'Shipped',
      statusHistory: [
        { status: 'Order Placed', note: 'Order received.', updatedAt: threeDaysAgo },
        { status: 'Order Confirmed', note: 'Payment verified.', updatedAt: threeDaysAgo },
        { status: 'Processing', note: 'Quality inspection passed.', updatedAt: yesterday },
        { status: 'Packed', note: 'Packed in ABIXO matte box.', updatedAt: yesterday },
        { status: 'Shipped', note: 'Dispatched via BlueDart Express.', updatedAt: now },
      ],
      createdAt: threeDaysAgo,
    },
    {
      orderId: 'ABX-20261205-8821',
      user: customer._id,
      customerInfo: {
        fullName: 'Arjun Verma',
        email: 'arjun.verma@example.com',
        phone: '+91 98111 22334',
      },
      shippingAddress: {
        addressLine: '14 Golf Links',
        city: 'New Delhi',
        state: 'Delhi',
        country: 'India',
        pincode: '110003',
      },
      items: [
        {
          product: createdProducts[9]._id,
          name: createdProducts[9].name,
          slug: createdProducts[9].slug,
          image: createdProducts[9].images[0].url,
          size: 'L',
          color: 'Obsidian Black',
          quantity: 1,
          price: createdProducts[9].sellingPrice,
        },
      ],
      subtotal: 6999,
      discountAmount: 0,
      shippingCharge: 0,
      totalAmount: 6999,
      paymentMethod: 'Credit Card',
      paymentStatus: 'Paid',
      orderStatus: 'Delivered',
      statusHistory: [
        { status: 'Order Placed', note: 'Order received.', updatedAt: threeDaysAgo },
        { status: 'Delivered', note: 'Delivered to recipient.', updatedAt: yesterday },
      ],
      createdAt: yesterday,
    },
  ]);

  console.log(
    `[ABIXO SEED] Complete: ${createdProducts.length} menswear & accessory products, 3 hero banners, 3 coupons, 2 orders.`
  );
}
