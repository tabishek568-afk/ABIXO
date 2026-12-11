import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import SEOHead from '../components/common/SEOHead';

export default function AboutPage() {
  return (
    <div>
      <SEOHead
        title="About ABIXO"
        description="More than fashion. It's an identity. Discover the ABIXO international streetwear story."
      />

      {/* Editorial Hero */}
      <section className="bg-[#090909] text-white py-20 sm:py-28">
        <div className="abixo-container grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <p className="text-[11px] uppercase tracking-[0.28em] text-[#BFC0C0] font-semibold">
              Brand Story · New York & Mumbai
            </p>
            <h1 className="font-display text-4xl sm:text-6xl font-extrabold uppercase tracking-tight leading-[0.98]">
              MORE THAN FASHION. IT’S AN IDENTITY.
            </h1>
            <p className="text-base sm:text-lg text-[#F5F4F0]/85 leading-relaxed max-w-2xl">
              ABIXO represents individuality, confidence and modern street culture. Inspired by
              contemporary American streetwear and global fashion movements, ABIXO brings together
              comfort, simplicity and bold personal expression.
            </p>
            <p className="text-sm sm:text-base text-[#BFC0C0] leading-relaxed max-w-2xl">
              Our vision is to make everyday men’s fashion more expressive, accessible and stylish —
              built from heavyweight 280–480 GSM organic cottons, precision-tailored pants, and
              architectural outerwear designed exclusively for modern men worldwide.
            </p>
            <div className="pt-4">
              <Link to="/shop" className="abixo-btn-white gap-2">
                Explore The Collection <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 aspect-[3/4] bg-[#242424] overflow-hidden">
            <img
              src="/images/about-editorial.png"
              alt="ABIXO Editorial"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Pillars */}
      <section className="abixo-container py-20 grid md:grid-cols-3 gap-8">
        {[
          {
            num: '01',
            title: 'HEAVYWEIGHT CRAFT',
            body: 'We mill dense 280 GSM jersey and 480 GSM loopback French Terry so every garment drapes with structure and lasts for years.',
          },
          {
            num: '02',
            title: 'AMERICAN STREET PROPORTIONS',
            body: 'Clean dropped shoulders, boxy proportions, and architectural silhouettes inspired by modern US luxury streetwear.',
          },
          {
            num: '03',
            title: 'GLOBAL ACCESSIBILITY',
            body: 'Built to serve trendsetters across India and the United States with rapid dispatch and uncompromising quality control.',
          },
        ].map((item) => (
          <div key={item.num} className="border-t-2 border-[#090909] pt-6 space-y-3">
            <span className="text-xs font-bold tracking-[0.22em] text-[#242424]/60">
              {item.num}
            </span>
            <h2 className="font-heading text-xl font-bold uppercase">{item.title}</h2>
            <p className="text-sm text-[#242424]/85 leading-relaxed">{item.body}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
