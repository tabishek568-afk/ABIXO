import { useState } from 'react';
import { Mail, MessageCircle, Instagram, ChevronDown } from 'lucide-react';
import SEOHead from '../components/common/SEOHead';
import { publicAPI } from '../api/services';
import { useToast } from '../context/ToastContext';
import { FAQS, WHATSAPP_NUMBER } from '../utils/constants';

export default function ContactSupportPage() {
  const { showToast } = useToast();
  const [form, setForm] = useState({ name: '', email: '', subject: '', orderId: '', message: '' });
  const [sending, setSending] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      const res = await publicAPI.submitContact(form);
      showToast(res.message);
      setForm({ name: '', email: '', subject: '', orderId: '', message: '' });
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="abixo-container py-12 sm:py-16 space-y-20">
      <SEOHead title="Contact & Client Support" description="Reach ABIXO support, FAQs, shipping, returns, and policies." />

      {/* Contact & Channels */}
      <div className="grid lg:grid-cols-12 gap-12">
        <div className="lg:col-span-5 space-y-6">
          <p className="text-[10px] uppercase tracking-[0.26em] text-[#242424]/70 font-semibold">
            Client Concierge
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold uppercase tracking-tight">
            Contact & Support
          </h1>
          <p className="text-sm text-[#242424] leading-relaxed">
            Questions about sizing, international shipping, or an existing ABIXO order? Connect with
            our concierge team directly.
          </p>

          <div className="space-y-3 pt-2">
            <a
              href="mailto:support@abixo.com"
              className="flex items-center gap-3 border border-[#BFC0C0] p-4 hover:border-[#090909] transition-colors"
            >
              <Mail className="w-5 h-5" />
              <div>
                <p className="text-xs font-bold uppercase tracking-wider">Support Email</p>
                <p className="text-xs text-[#242424]/80">support@abixo.com</p>
              </div>
            </a>

            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}?text=Hi%20ABIXO%20Support%2C%20I%20have%20a%20question.`}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-3 border border-[#090909] bg-[#090909] text-white p-4 hover:bg-[#242424] transition-colors"
            >
              <MessageCircle className="w-5 h-5" />
              <div>
                <p className="text-xs font-bold uppercase tracking-wider">WhatsApp Support</p>
                <p className="text-xs text-[#BFC0C0]">Instant chat with an ABIXO stylist</p>
              </div>
            </a>

            <a
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-3 border border-[#BFC0C0] p-4 hover:border-[#090909] transition-colors"
            >
              <Instagram className="w-5 h-5" />
              <div>
                <p className="text-xs font-bold uppercase tracking-wider">Instagram</p>
                <p className="text-xs text-[#242424]/80">@abixo.official</p>
              </div>
            </a>
          </div>
        </div>

        {/* Contact Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 bg-[#F5F4F0] p-7 sm:p-10 border border-[#BFC0C0]/40 space-y-4"
        >
          <h2 className="font-heading text-xl font-bold uppercase">Send a Message</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <input
              type="text"
              required
              placeholder="Your Name *"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="abixo-input"
            />
            <input
              type="email"
              required
              placeholder="Email Address *"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="abixo-input"
            />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <input
              type="text"
              required
              placeholder="Subject *"
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
              className="abixo-input"
            />
            <input
              type="text"
              placeholder="Order ID (Optional)"
              value={form.orderId}
              onChange={(e) => setForm({ ...form, orderId: e.target.value })}
              className="abixo-input"
            />
          </div>
          <textarea
            rows={5}
            required
            placeholder="How can we assist you? *"
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            className="abixo-input"
          />
          <button type="submit" disabled={sending} className="abixo-btn-primary">
            {sending ? 'Sending...' : 'Send Message'}
          </button>
        </form>
      </div>

      {/* FAQs */}
      <section id="faq" className="pt-8 border-t border-[#BFC0C0]/40">
        <h2 className="font-heading text-2xl font-bold uppercase mb-6">
          Frequently Asked Questions
        </h2>
        <div className="divide-y divide-[#BFC0C0]/40 border-y border-[#BFC0C0]/40">
          {FAQS.map((item, idx) => (
            <div key={item.q}>
              <button
                onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                className="w-full py-5 flex items-center justify-between text-left text-sm font-semibold uppercase tracking-wide"
              >
                {item.q}
                <ChevronDown
                  className={`w-4 h-4 transition-transform ${openFaq === idx ? 'rotate-180' : ''}`}
                />
              </button>
              {openFaq === idx && (
                <p className="pb-5 text-sm text-[#242424]/85 leading-relaxed">{item.a}</p>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Policies Grid */}
      <section className="grid md:grid-cols-2 gap-8 pt-4">
        <div id="shipping" className="border border-[#BFC0C0]/50 p-6 space-y-2">
          <h3 className="font-heading text-base font-bold uppercase">Shipping Information</h3>
          <p className="text-xs text-[#242424]/85 leading-relaxed">
            Orders above ₹999 ship free across India (2–3 days in metros, 4–5 days nationwide). US
            orders dispatch via DHL Express in 5–7 business days.
          </p>
        </div>
        <div id="returns" className="border border-[#BFC0C0]/50 p-6 space-y-2">
          <h3 className="font-heading text-base font-bold uppercase">Return & Exchange Policy</h3>
          <p className="text-xs text-[#242424]/85 leading-relaxed">
            Enjoy 14-day hassle-free returns and complimentary size exchanges on unworn items with
            original tags and packaging intact.
          </p>
        </div>
        <div id="privacy" className="border border-[#BFC0C0]/50 p-6 space-y-2">
          <h3 className="font-heading text-base font-bold uppercase">Privacy Policy</h3>
          <p className="text-xs text-[#242424]/85 leading-relaxed">
            ABIXO encrypts all personal data and never stores raw credit/debit card details. Payment
            transactions are handled via PCI-DSS compliant Razorpay gateways.
          </p>
        </div>
        <div id="terms" className="border border-[#BFC0C0]/50 p-6 space-y-2">
          <h3 className="font-heading text-base font-bold uppercase">Terms & Conditions</h3>
          <p className="text-xs text-[#242424]/85 leading-relaxed">
            All designs, trademarks, and photography belong to ABIXO International. Prices are
            inclusive of applicable Indian taxes.
          </p>
        </div>
      </section>
    </div>
  );
}
