import React, { useState } from 'react';
import { useRouter } from '../router/RouterContext';
import { useProducts } from '../context/ProductContext';
import { CATEGORIES } from '../data/categories';
import { ProductCard } from '../components/ui/ProductCard';
import { useNotification } from '../context/NotificationContext';
import {
  ArrowRight,
  Sparkles,
  Flame,
  ShieldCheck,
  Truck,
  RotateCcw,
  Headphones,
  CheckCircle2,
  Mail,
  ChevronRight,
  Percent,
} from 'lucide-react';

export const HomePage: React.FC = () => {
  const { navigate } = useRouter();
  const { publishedProducts } = useProducts();
  const { showToast } = useNotification();
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [isSubscribed, setIsSubscribed] = useState(false);

  // Filtered collections from dynamic admin-synced products
  const trendingProducts = publishedProducts.filter((p) => p.isTrending).slice(0, 8);
  const bestDeals = publishedProducts.filter((p) => p.discountPercentage >= 52).slice(0, 8);
  const electronicsPicks = publishedProducts.filter((p) => p.category === 'electronics').slice(0, 4);
  const fashionPicks = publishedProducts.filter((p) => p.category === 'womens-fashion' || p.category === 'mens-fashion').slice(0, 4);

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail || !newsletterEmail.includes('@')) {
      showToast('Please enter a valid email address', 'error');
      return;
    }
    setIsSubscribed(true);
    showToast('Subscribed! Check your inbox for 10% coupon code: WELCOME10', 'success');
    setNewsletterEmail('');
  };

  return (
    <div className="space-y-12 sm:space-y-16 pb-16">
      
      {/* ================= HERO SECTION ================= */}
      <section className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-6">
        <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-charcoal via-charcoal to-charcoal text-white shadow-xl border border-pure-white/10">
          
          {/* Subtle Ambient Glow */}
          <div className="absolute top-0 right-0 w-96 h-96 bg-gold/20 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-1/3 w-80 h-80 bg-gold/15 rounded-full blur-2xl pointer-events-none" />

          <div className="grid grid-cols-1 lg:grid-cols-12 items-center min-h-[460px] lg:min-h-[500px]">
            
            {/* Left Content Column */}
            <div className="lg:col-span-7 p-6 sm:p-10 lg:p-14 z-10 flex flex-col justify-center">
              
              {/* Badge */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-xs font-semibold text-champagne-light mb-5 w-fit">
                <Sparkles className="w-3.5 h-3.5 text-champagne" />
                <span>SS ENTERPRISES GRAND FESTIVE SHOWCASE</span>
              </div>

              {/* Headline */}
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-[1.15] text-balance">
                Everything You Need. <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-champagne-light to-champagne">
                  All in One Place.
                </span>
              </h1>

              {/* Description */}
              <p className="mt-4 text-sm sm:text-base text-ivory/80 max-w-xl font-normal leading-relaxed">
                Discover India's most curated multi-category marketplace. From pure Kanjeevaram silk sarees and tailored linen wear to studio-grade acoustics and authentic Ayurvedic wellness essentials.
              </p>

              {/* Highlights & CTAs */}
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  onClick={() => navigate('/products')}
                  className="px-6 py-3.5 bg-gold hover:bg-champagne text-charcoal text-sm font-bold rounded-xl shadow-md hover:shadow-lg flex items-center gap-2 transition-all group cursor-pointer active:scale-98"
                >
                  <span>Explore Marketplace</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>

                <button
                  onClick={() => navigate('/category', { categorySlug: 'womens-fashion' })}
                  className="px-6 py-3.5 bg-white/10 hover:bg-white/15 text-white border border-white/20 text-sm font-semibold rounded-xl backdrop-blur-md transition-colors cursor-pointer"
                >
                  Festive Edit
                </button>
              </div>

              {/* Quick Trust Highlights */}
              <div className="mt-8 pt-6 border-t border-white/10 flex flex-wrap items-center gap-6 text-xs text-ivory/80">
                <span className="flex items-center gap-1.5 font-medium">
                  <CheckCircle2 className="w-4 h-4 text-champagne" />
                  100% Verified Indian Sellers
                </span>
                <span className="flex items-center gap-1.5 font-medium">
                  <CheckCircle2 className="w-4 h-4 text-champagne" />
                  Delivery Available in Gurugram
                </span>
                <span className="flex items-center gap-1.5 font-medium">
                  <CheckCircle2 className="w-4 h-4 text-champagne" />
                  Doorstep 7-Day Returns
                </span>
              </div>
            </div>

            {/* Right Image Showcase Column */}
            <div className="lg:col-span-5 h-72 sm:h-96 lg:h-full relative overflow-hidden flex items-center justify-center p-4 lg:p-8">
              <div className="relative w-full h-full max-h-[420px] rounded-2xl overflow-hidden border border-white/15 shadow-2xl group">
                <img
                  src="https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1000&q=80"
                  alt="SS Enterprises Showcase"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80';
                  }}
                />
                
                {/* Overlay Floating Card */}
                <div className="absolute bottom-4 left-4 right-4 p-4 rounded-xl bg-black/60 backdrop-blur-md border border-white/20 text-white flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-champagne-light">
                      Limited Festive Offer
                    </span>
                    <p className="text-xs font-semibold mt-0.5">Extra 20% Off With Code</p>
                  </div>
                  <span className="px-3 py-1 bg-white text-charcoal font-mono font-bold text-xs rounded-md">
                    SSENTERPRISE20
                  </span>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ================= SHOP BY CATEGORY ================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-2">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-gold-deep">
              Curated Collections
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-charcoal mt-1">
              Shop By Category
            </h2>
          </div>
          <button
            onClick={() => navigate('/products')}
            className="text-xs font-bold text-gold-deep hover:underline flex items-center gap-1 group self-start sm:self-auto cursor-pointer"
          >
            <span>View All Departments</span>
            <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-6">
          {CATEGORIES.map((cat) => (
            <div
              key={cat.id}
              onClick={() => navigate('/category', { categorySlug: cat.slug })}
              className="group bg-white rounded-2xl border border-champagne/50 p-3 sm:p-4 hover:shadow-lg hover:border-gold/40 hover:-translate-y-1 transition-all cursor-pointer flex flex-col justify-between"
            >
              <div className="relative aspect-square w-full rounded-xl overflow-hidden bg-ivory mb-3">
                <img
                  src={cat.image}
                  alt={cat.name}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src =
                      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=400&q=80';
                  }}
                />
                {cat.badge && (
                  <span className="absolute top-2 left-2 bg-charcoal/85 text-white text-[10px] font-semibold px-2 py-0.5 rounded-md backdrop-blur-xs">
                    {cat.badge}
                  </span>
                )}
              </div>

              <div>
                <h3 className="text-xs sm:text-sm font-bold text-charcoal group-hover:text-gold-deep transition-colors truncate">
                  {cat.name}
                </h3>
                <p className="text-[11px] text-charcoal-soft mt-0.5">{cat.itemCount}+ Products</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ================= TRENDING PRODUCTS ================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-2">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-gold-deep">
              <Flame className="w-4 h-4 fill-gold text-gold-deep" />
              <span>Most Popular This Week</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-charcoal mt-1">
              Trending Products
            </h2>
          </div>
          <button
            onClick={() => navigate('/products')}
            className="text-xs font-bold text-gold-deep hover:underline flex items-center gap-1 group self-start sm:self-auto cursor-pointer"
          >
            <span>See All Products</span>
            <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {trendingProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* ================= BEST DEALS BANNER & GRID ================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-champagne-light border border-champagne/50 p-6 sm:p-10 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-2">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-gold-deep">
                <Percent className="w-4 h-4" />
                <span>Heavy Discounts</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-charcoal mt-1">
                Best Value Deals (50%+ Off)
              </h2>
            </div>
            <button
              onClick={() => navigate('/products')}
              className="px-4 py-2 bg-charcoal text-white text-xs font-bold rounded-xl hover:bg-gold-deep transition-colors self-start sm:self-auto shadow-xs cursor-pointer"
            >
              Shop All Deals
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {bestDeals.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* ================= FEATURED COLLECTIONS SPLIT ================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        
        {/* Electronics Collection */}
        <div>
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-xl sm:text-2xl font-bold text-charcoal">
                Smart Electronics & Audio
              </h3>
              <p className="text-xs text-charcoal-soft mt-0.5">High-fidelity sound, AMOLED wearables and fast-charging power gear</p>
            </div>
            <button
              onClick={() => navigate('/category', { categorySlug: 'electronics' })}
              className="text-xs font-semibold text-gold-deep hover:underline cursor-pointer"
            >
              View Electronics →
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {electronicsPicks.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>

        {/* Fashion Collection */}
        <div>
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-xl sm:text-2xl font-bold text-charcoal">
                Indian Ethnic & Contemporary Fashion
              </h3>
              <p className="text-xs text-charcoal-soft mt-0.5">Pure handloom silk sarees, Lucknowi Chikankari, and tailored Bandhgalas</p>
            </div>
            <button
              onClick={() => navigate('/category', { categorySlug: 'womens-fashion' })}
              className="text-xs font-semibold text-gold-deep hover:underline cursor-pointer"
            >
              View Fashion Edit →
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {fashionPicks.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>

      </section>

      {/* ================= WHY CHOOSE US ================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-3xl border border-champagne/50 p-8 sm:p-12 shadow-xs">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-xs font-bold uppercase tracking-wider text-gold-deep">
              The SS Enterprises Assurance
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-charcoal mt-1">
              Why Indian Shoppers Trust Us
            </h2>
            <p className="text-xs sm:text-sm text-charcoal-soft mt-2">
              We bridge traditional Indian artisans and premier electronics manufacturers with direct-to-consumer reliability and ironclad guarantees.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-6 text-center">
            <div className="p-4 flex flex-col items-center">
              <div className="w-12 h-12 rounded-2xl bg-gold/15 text-gold-deep flex items-center justify-center mb-3">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h4 className="text-sm font-bold text-charcoal">Quality Verified</h4>
              <p className="text-xs text-charcoal-soft mt-1">Every item passes 18-point quality verification checks</p>
            </div>

            <div className="p-4 flex flex-col items-center">
              <div className="w-12 h-12 rounded-2xl bg-gold/15 text-gold-deep flex items-center justify-center mb-3">
                <Truck className="w-6 h-6" />
              </div>
              <h4 className="text-sm font-bold text-charcoal">Gurugram Delivery</h4>
              <p className="text-xs text-charcoal-soft mt-1">Currently available across Gurugram with same-day and 24h express shipping</p>
            </div>

            <div className="p-4 flex flex-col items-center">
              <div className="w-12 h-12 rounded-2xl bg-gold/15 text-gold-deep flex items-center justify-center mb-3">
                <RotateCcw className="w-6 h-6" />
              </div>
              <h4 className="text-sm font-bold text-charcoal">7-Day Free Returns</h4>
              <p className="text-xs text-charcoal-soft mt-1">No-questions-asked doorstep return pickup and quick refund</p>
            </div>

            <div className="p-4 flex flex-col items-center">
              <div className="w-12 h-12 rounded-2xl bg-gold/15 text-gold-deep flex items-center justify-center mb-3">
                <Headphones className="w-6 h-6" />
              </div>
              <h4 className="text-sm font-bold text-charcoal">Direct Support</h4>
              <p className="text-xs text-charcoal-soft mt-1">Dedicated helpline: 8285175906 (9 AM - 9 PM IST)</p>
            </div>

            <div className="p-4 flex flex-col items-center">
              <div className="w-12 h-12 rounded-2xl bg-gold/15 text-gold-deep flex items-center justify-center mb-3">
                <Percent className="w-6 h-6" />
              </div>
              <h4 className="text-sm font-bold text-charcoal">Fair Value Pricing</h4>
              <p className="text-xs text-charcoal-soft mt-1">Direct from makers with zero unnecessary middlemen markup</p>
            </div>
          </div>
        </div>
      </section>

      {/* ================= NEWSLETTER SECTION ================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-charcoal text-white p-8 sm:p-12 text-center relative overflow-hidden shadow-xl border border-pure-white/10">
          <div className="max-w-xl mx-auto relative z-10">
            <Mail className="w-10 h-10 text-champagne-light mx-auto mb-4" />
            <h2 className="text-2xl sm:text-3xl font-extrabold">
              Get Exclusive Festive Offers First
            </h2>
            <p className="text-xs sm:text-sm text-ivory/80 mt-2">
              Subscribe to the SS ENTERPRISES VIP newsletter and receive an instant 10% coupon code plus first access to seasonal flash sales.
            </p>

            {isSubscribed ? (
              <div className="mt-6 p-4 rounded-xl bg-white/20 backdrop-blur-md border border-white/30 text-white font-medium text-sm flex items-center justify-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-champagne" />
                <span>You're on the list! Use code <strong>WELCOME10</strong> on your first order.</span>
              </div>
            ) : (
              <form onSubmit={handleNewsletterSubmit} className="mt-6 flex flex-col sm:flex-row gap-3">
                <input
                  type="email"
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="Enter your email address..."
                  required
                  className="flex-1 px-4 py-3 rounded-xl bg-white text-charcoal text-sm placeholder-charcoal-soft focus:outline-none focus:ring-2 focus:ring-gold"
                />
                <button
                  type="submit"
                  className="px-6 py-3 bg-gold hover:bg-champagne text-charcoal text-sm font-bold rounded-xl transition-colors shrink-0 shadow-md cursor-pointer"
                >
                  Subscribe Now
                </button>
              </form>
            )}

            <p className="text-[11px] text-white/60 mt-3">
              We respect your privacy. Unsubscribe anytime with 1-click.
            </p>
          </div>
        </div>
      </section>

    </div>
  );
};
