import React from 'react';
import { Scale } from 'lucide-react';
import { BackButton } from '../components/common/BackButton';
import { Breadcrumbs } from '../components/common/Breadcrumbs';

export const TermsConditionsPage: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Navigation & Breadcrumbs */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-champagne/50 pb-4">
        <Breadcrumbs items={[{ label: 'Terms & Conditions' }]} />
        <BackButton fallback="/" />
      </div>

      {/* Title */}
      <div className="pb-4">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gold-deep mb-1">
          <Scale className="w-4 h-4 text-gold-deep" />
          <span>User Agreement</span>
        </div>
        <h1 className="text-3xl font-extrabold text-charcoal font-['Outfit',sans-serif]">
          Terms & Conditions
        </h1>
        <p className="text-xs text-charcoal-soft mt-1">
          Effective Date: 28 October 2026 · Governing Online Transactions on SS ENTERPRISES
        </p>
      </div>

      <div className="bg-white rounded-3xl border border-champagne/50 p-6 sm:p-10 shadow-xs space-y-8 text-xs sm:text-sm text-charcoal/90 leading-relaxed">
        
        <section className="space-y-3">
          <h2 className="text-base sm:text-lg font-bold text-charcoal">1. Acceptance of Terms</h2>
          <p>
            By accessing or using the SS ENTERPRISES marketplace website and associated mobile touch experiences, you agree to be bound by these Terms and Conditions and our Privacy Policy. If you do not agree, please refrain from using the platform.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-base sm:text-lg font-bold text-charcoal">2. Marketplace Platform Role</h2>
          <p>
            SS ENTERPRISES operates as a multi-category Indian online marketplace facilitating commercial discovery, ordering, and delivery of products between verified independent sellers, artisans, brand partners, and end consumers across India.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-base sm:text-lg font-bold text-charcoal">3. Pricing, Taxes & Discounts</h2>
          <p>
            All prices displayed on SS ENTERPRISES are quoted in Indian Rupees (INR / ₹) and are inclusive of applicable Goods and Services Tax (GST) unless explicitly noted. Promo codes (e.g. WELCOME10, SSENTERPRISE20) are subject to specific promotional periods and terms.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-base sm:text-lg font-bold text-charcoal">4. Shipping & Delivery</h2>
          <p>
            Standard orders are dispatched within 24 business hours from fulfillment centers. Delivery services are currently available exclusively within Gurugram, Haryana. While we make every endeavor to meet estimated delivery dates, unforeseen transit events may occasionally impact courier timelines. Free delivery applies to orders with a cart subtotal above ₹499.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-base sm:text-lg font-bold text-charcoal">5. 7-Day Returns & Replacements</h2>
          <p>
            Eligible items may be returned within 7 calendar days of confirmed delivery provided they are unused, with tags attached, and in original packaging. Hygiene products, intimate apparel, and opened gourmet perishables are exempt from return unless delivered damaged.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-base sm:text-lg font-bold text-charcoal">6. Governing Law & Jurisdiction</h2>
          <p>
            These Terms and Conditions shall be governed by and construed in accordance with the laws of India. Any legal disputes arising out of transactions executed on SS ENTERPRISES shall fall under the exclusive jurisdiction of the competent courts in Bengaluru, Karnataka, India.
          </p>
        </section>

      </div>

    </div>
  );
};
