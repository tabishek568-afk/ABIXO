export const MENS_CATEGORIES = [
  'Oversized T-Shirts',
  'Regular T-Shirts',
  'Polo T-Shirts',
  'Casual Shirts',
  'Formal Shirts',
  'Jeans',
  'Cargo Pants',
  'Formal Pants',
  'Hoodies',
  'Jackets',
  'Accessories',
];

export const NAV_CATEGORY_GROUPS = [
  { label: 'T-Shirts', to: '/shop?category=T-Shirts', sub: ['Oversized T-Shirts', 'Regular T-Shirts', 'Polo T-Shirts'] },
  { label: 'Shirts', to: '/shop?category=Shirts', sub: ['Casual Shirts', 'Formal Shirts'] },
  { label: 'Jeans', to: '/shop?category=Jeans' },
  { label: 'Pants', to: '/shop?category=Pants', sub: ['Cargo Pants', 'Formal Pants'] },
  { label: 'Hoodies', to: '/shop?category=Hoodies' },
  { label: 'Jackets', to: '/shop?category=Jackets' },
  { label: 'Accessories', to: '/shop?category=Accessories' },
];

export const ALL_CATEGORIES = MENS_CATEGORIES;

export const COLLECTIONS_LIST = [
  'New Arrivals',
  'Best Sellers',
  'Trending',
  'Limited Edition',
  'Oversized Streetwear',
  'Sale',
];

export const SIZES_LIST = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'ONE SIZE'];

export const COLORS_LIST = [
  { name: 'Obsidian Black', hex: '#090909' },
  { name: 'Off White', hex: '#F5F4F0' },
  { name: 'Pure White', hex: '#FFFFFF' },
  { name: 'Charcoal', hex: '#242424' },
  { name: 'Washed Charcoal', hex: '#3A3A3A' },
  { name: 'Silver Slate', hex: '#BFC0C0' },
];

export const ORDER_STEPS = [
  'Order Placed',
  'Order Confirmed',
  'Processing',
  'Packed',
  'Shipped',
  'Out for Delivery',
  'Delivered',
];

export const FREE_SHIPPING_THRESHOLD = 999;
export const STANDARD_SHIPPING_CHARGE = 99;

export const WHATSAPP_NUMBER = import.meta.env.VITE_WHATSAPP_NUMBER || '919999999999';

export const SIZE_GUIDE_ROWS = [
  { size: 'XS', chest: '36–38"', length: '26.5"', shoulder: '19.5"' },
  { size: 'S', chest: '38–40"', length: '27.5"', shoulder: '20.5"' },
  { size: 'M', chest: '40–42"', length: '28.5"', shoulder: '21.5"' },
  { size: 'L', chest: '42–44"', length: '29.5"', shoulder: '22.5"' },
  { size: 'XL', chest: '44–46"', length: '30.5"', shoulder: '23.5"' },
  { size: 'XXL', chest: '46–48"', length: '31.5"', shoulder: '24.5"' },
];

export const CUSTOMER_TESTIMONIALS = [
  {
    name: 'Rohan Malhotra',
    city: 'Mumbai, IN',
    item: 'Noir 480GSM Boxy Loopback Hoodie',
    quote:
      'The 480 GSM fabric weight and structured hood silhouette easily stand beside luxury LA streetwear brands at three times the price.',
  },
  {
    name: 'Arjun Verma',
    city: 'New York, US',
    item: 'Bronx Atelier Wool Varsity Jacket',
    quote:
      'Sharp menswear tailoring, matte hardware, and arrived in Manhattan within 5 days. ABIXO has become my daily uniform.',
  },
  {
    name: 'Kabir Khanna',
    city: 'Bengaluru, IN',
    item: 'Vanguard Technical Parachute Cargo',
    quote:
      'Finally a men’s brand doing proper wide-leg boxy proportions without compromising stitch quality or fabric density.',
  },
];

export const FAQS = [
  {
    q: 'How long does shipping take in India & the United States?',
    a: 'Orders across Indian metro cities arrive in 2–3 business days (4–5 days nationwide). International Express orders to the United States ship via DHL Express in 5–7 business days. All orders above ₹999 qualify for complimentary shipping across India.',
  },
  {
    q: 'What is ABIXO’s return & exchange policy?',
    a: 'We offer hassle-free 14-day returns and instant size exchanges on all unworn garments with original tags intact. Limited Edition drops are eligible for size exchange or store credit.',
  },
  {
    q: 'How do your Oversized Streetwear fits run?',
    a: 'Our Men’s Oversized T-Shirts and 480 GSM Hoodies feature a boxy American drop-shoulder block. Order your usual size for an intentional streetwear drape, or size down one size for a closer fit.',
  },
  {
    q: 'Are payments secure on ABIXO?',
    a: 'All online payments (UPI, Google Pay, PhonePe, Credit & Debit Cards) are processed via 256-bit SSL encrypted Razorpay gateways. ABIXO never stores raw card details.',
  },
];
