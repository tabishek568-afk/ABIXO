import { Link } from 'react-router-dom';
import { Instagram, MessageCircle } from 'lucide-react';
import AbixoLogo from '../common/AbixoLogo';
import { WHATSAPP_NUMBER } from '../../utils/constants';

export default function Footer() {
  return (
    <footer className="bg-[#090909] text-white border-t border-[#242424]">
      <div className="abixo-container py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-14 border-b border-[#242424]">
          {/* Brand */}
          <div className="lg:col-span-2 space-y-5">
            <AbixoLogo light size="md" />
            <p className="text-xs uppercase tracking-[0.22em] text-[#BFC0C0]">
              WEAR CONFIDENCE. LIVE DIFFERENT.
            </p>
            <p className="text-sm text-[#BFC0C0]/80 max-w-sm leading-relaxed">
              An American-inspired international men’s streetwear and lifestyle fashion house
              engineered for modern masculine silhouettes, heavyweight textiles, and everyday
              presence across the United States and India.
            </p>
            <div className="flex items-center gap-4 pt-2">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-white/25 px-4 py-2 text-xs uppercase tracking-[0.18em] text-white hover:bg-[#3652E1] hover:border-[#3652E1] transition-colors"
              >
                <Instagram className="w-3.5 h-3.5" /> Instagram
              </a>
              <a
                href={`https://wa.me/${WHATSAPP_NUMBER}?text=Hi%20ABIXO%20Concierge%2C%20I%20need%20help%20with%20an%20order.`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-white/25 px-4 py-2 text-xs uppercase tracking-[0.18em] text-white hover:bg-[#3652E1] hover:border-[#3652E1] transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
              </a>
            </div>
          </div>

          {/* Shop Categories */}
          <div>
            <h3 className="text-[11px] uppercase tracking-[0.22em] font-semibold text-white mb-4">
              Shop Menswear
            </h3>
            <ul className="space-y-2.5 text-sm text-[#BFC0C0]">
              <li><Link to="/shop?collection=New%20Arrivals" className="hover:text-white transition-colors">New Arrivals</Link></li>
              <li><Link to="/shop?category=T-Shirts" className="hover:text-white transition-colors">T-Shirts</Link></li>
              <li><Link to="/shop?category=Shirts" className="hover:text-white transition-colors">Shirts</Link></li>
              <li><Link to="/shop?category=Jeans" className="hover:text-white transition-colors">Jeans</Link></li>
              <li><Link to="/shop?category=Pants" className="hover:text-white transition-colors">Pants</Link></li>
              <li><Link to="/shop?category=Hoodies" className="hover:text-white transition-colors">Hoodies</Link></li>
              <li><Link to="/shop?category=Jackets" className="hover:text-white transition-colors">Jackets</Link></li>
              <li><Link to="/shop?category=Accessories" className="hover:text-white transition-colors">Accessories</Link></li>
            </ul>
          </div>

          {/* Client Care */}
          <div>
            <h3 className="text-[11px] uppercase tracking-[0.22em] font-semibold text-white mb-4">
              Client Care
            </h3>
            <ul className="space-y-2.5 text-sm text-[#BFC0C0]">
              <li><Link to="/track-order" className="hover:text-white transition-colors">Track Your Order</Link></li>
              <li><Link to="/contact" className="hover:text-white transition-colors">Contact & Support</Link></li>
              <li><Link to="/contact#shipping" className="hover:text-white transition-colors">Shipping Information</Link></li>
              <li><Link to="/contact#returns" className="hover:text-white transition-colors">Returns & Exchanges</Link></li>
              <li><Link to="/contact#faq" className="hover:text-white transition-colors">FAQs</Link></li>
            </ul>
          </div>

          {/* Brand & Legal */}
          <div>
            <h3 className="text-[11px] uppercase tracking-[0.22em] font-semibold text-white mb-4">
              The House
            </h3>
            <ul className="space-y-2.5 text-sm text-[#BFC0C0]">
              <li><Link to="/about" className="hover:text-white transition-colors">About ABIXO</Link></li>
              <li><Link to="/account" className="hover:text-white transition-colors">My Account</Link></li>
              <li><Link to="/wishlist" className="hover:text-white transition-colors">Wishlist</Link></li>
              <li><Link to="/contact#privacy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
              <li><Link to="/contact#terms" className="hover:text-white transition-colors">Terms & Conditions</Link></li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] uppercase tracking-[0.18em] text-[#BFC0C0]/70">
          <p>© {new Date().getFullYear()} ABIXO MENSWEAR INTERNATIONAL. ALL RIGHTS RESERVED.</p>
          <div className="flex items-center gap-6">
            <span>UPI · CARDS · COD</span>
            <span>NEW YORK · MUMBAI</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
