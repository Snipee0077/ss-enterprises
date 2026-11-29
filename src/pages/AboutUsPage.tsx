import React from 'react';
import { useRouter } from '../router/RouterContext';
import { BackButton } from '../components/common/BackButton';
import { Breadcrumbs } from '../components/common/Breadcrumbs';
import {
  Award,
  MapPin,
  TrendingUp,
  HeartHandshake,
} from 'lucide-react';

export const AboutUsPage: React.FC = () => {
  const { navigate } = useRouter();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-12">
      
      {/* Navigation Breadcrumb & Back Button */}
      <div className="flex items-center gap-3 pb-3 border-b border-champagne/50 flex-wrap">
        <BackButton fallback="/" label="Back to Home" />
        <Breadcrumbs items={[{ label: 'About SS Enterprises' }]} />
      </div>

      {/* Hero Banner */}
      <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-charcoal via-charcoal to-charcoal text-white p-8 sm:p-14 shadow-xl border border-pure-white/10">
        <div className="max-w-3xl relative z-10 space-y-4">
          <span className="inline-block px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md text-champagne-light text-xs font-bold border border-white/15">
            OUR BRAND MISSION
          </span>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
            Crafting India's Most Trusted Marketplace.
          </h1>
          <p className="text-xs sm:text-base text-ivory/80 leading-relaxed max-w-2xl">
            SS ENTERPRISES was founded with a singular conviction: that every Indian consumer deserves direct access to authentic regional craftsmanship, certified electronics, and pure wellness products without opaque pricing or inflated retail markups.
          </p>
        </div>
      </div>

      {/* Metrics Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 text-center">
        <div className="p-6 rounded-3xl bg-white border border-champagne/50 shadow-xs">
          <span className="text-3xl sm:text-4xl font-black text-gold-deep tabular-nums">
            50,000+
          </span>
          <p className="text-xs font-bold text-charcoal mt-1">Delighted Indian Shoppers</p>
          <p className="text-[11px] text-charcoal-soft mt-0.5">Across Tier 1, 2 and 3 cities</p>
        </div>

        <div className="p-6 rounded-3xl bg-white border border-champagne/50 shadow-xs">
          <span className="text-3xl sm:text-4xl font-black text-gold-deep tabular-nums">
            1,200+
          </span>
          <p className="text-xs font-bold text-charcoal mt-1">Direct Indian Artisans & Brands</p>
          <p className="text-[11px] text-charcoal-soft mt-0.5">Empowered through digital commerce</p>
        </div>

        <div className="p-6 rounded-3xl bg-white border border-champagne/50 shadow-xs">
          <span className="text-2xl sm:text-3xl font-black text-gold-deep">
            Gurugram
          </span>
          <p className="text-xs font-bold text-charcoal mt-1">Exclusive Delivery in Gurugram</p>
          <p className="text-[11px] text-charcoal-soft mt-0.5">Rapid 24h doorstep fulfillment</p>
        </div>

        <div className="p-6 rounded-3xl bg-white border border-champagne/50 shadow-xs">
          <span className="text-3xl sm:text-4xl font-black text-gold-deep tabular-nums">
            99.4%
          </span>
          <p className="text-xs font-bold text-charcoal mt-1">On-Time Delivery Rate</p>
          <p className="text-[11px] text-charcoal-soft mt-0.5">Backed by 7-day easy returns</p>
        </div>
      </div>

      {/* Brand Pillars */}
      <div className="space-y-8">
        <div className="text-center max-w-xl mx-auto">
          <span className="text-xs font-bold uppercase tracking-wider text-gold-deep">Core Values</span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-charcoal mt-1">
            What Defines SS ENTERPRISES
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white rounded-3xl border border-champagne/50 p-8 shadow-xs space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-champagne-light text-gold-deep flex items-center justify-center">
              <Award className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-charcoal">Uncompromising Authenticity</h3>
            <p className="text-xs text-charcoal-soft leading-relaxed">
              From pure Kanchipuram silk sarees carrying verified Silk Mark certification to BIS-tested tech accessories, every product in our catalog undergoes rigorous source verification.
            </p>
          </div>

          <div className="bg-white rounded-3xl border border-champagne/50 p-8 shadow-xs space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-gold/15 text-gold-deep flex items-center justify-center">
              <HeartHandshake className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-charcoal">Customer First, Always</h3>
            <p className="text-xs text-charcoal-soft leading-relaxed">
              We eliminate friction with real Cash on Delivery, instant UPI QR payments, 7-day doorstep replacement pickups, and human customer service agents available 7 days a week.
            </p>
          </div>

          <div className="bg-white rounded-3xl border border-champagne/50 p-8 shadow-xs space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-champagne-light text-gold-deep flex items-center justify-center">
              <TrendingUp className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-charcoal">Empowering Regional Makers</h3>
            <p className="text-xs text-charcoal-soft leading-relaxed">
              We partner directly with traditional weaving clusters in Varanasi, leather artisans in Kolhapur, and brass metalsmiths in Moradabad to preserve heritage crafts.
            </p>
          </div>
        </div>
      </div>

      {/* Leadership & Head Office */}
      <div className="bg-white rounded-3xl border border-champagne/50 p-8 sm:p-12 shadow-xs flex flex-col md:flex-row items-center justify-between gap-8">
        <div className="space-y-3 max-w-xl">
          <span className="text-xs font-bold uppercase tracking-wider text-gold-deep">Our Headquarters</span>
          <h3 className="text-xl sm:text-2xl font-bold text-charcoal">
            Located in Bengaluru, Karnataka
          </h3>
          <p className="text-xs text-charcoal-soft leading-relaxed">
            SS ENTERPRISES Pvt. Ltd. operates from our state-of-the-art tech and fulfillment headquarters in HSR Layout, Bengaluru, managing distribution across regional logistics hubs in Mumbai, Delhi NCR, Kolkata, and Chennai.
          </p>
          <div className="pt-2 flex items-center gap-2 text-xs font-semibold text-charcoal">
            <MapPin className="w-4 h-4 text-gold-deep" />
            <span>SS Tower, Sector 3, HSR Layout, Bengaluru 560102</span>
          </div>
        </div>

        <button
          onClick={() => navigate('/products')}
          className="px-6 py-3.5 bg-charcoal hover:bg-gold-deep text-white text-xs font-bold rounded-xl shadow-md transition-colors shrink-0 cursor-pointer"
        >
          Explore Our Marketplace →
        </button>
      </div>

    </div>
  );
};
