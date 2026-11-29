import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { BackButton } from '../components/common/BackButton';
import { Breadcrumbs } from '../components/common/Breadcrumbs';

export const PrivacyPolicyPage: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Navigation & Breadcrumbs */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-champagne/50 pb-4">
        <Breadcrumbs items={[{ label: 'Privacy Policy' }]} />
        <BackButton fallback="/" />
      </div>

      {/* Title */}
      <div className="pb-4">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gold-deep mb-1">
          <ShieldCheck className="w-4 h-4 text-gold-deep" />
          <span>Legal & Compliance</span>
        </div>
        <h1 className="text-3xl font-extrabold text-charcoal font-['Outfit',sans-serif]">
          Privacy Policy
        </h1>
        <p className="text-xs text-charcoal-soft mt-1">
          Last Updated: 28 October 2026 · Compliant with the Digital Personal Data Protection Act (DPDP Act, India)
        </p>
      </div>

      <div className="bg-white rounded-3xl border border-champagne/50 p-6 sm:p-10 shadow-xs space-y-8 text-xs sm:text-sm text-charcoal/90 leading-relaxed">
        
        <section className="space-y-3">
          <h2 className="text-base sm:text-lg font-bold text-charcoal">1. Introduction</h2>
          <p>
            SS ENTERPRISES Pvt. Ltd. ("SS Enterprises", "we", "us", or "our") respects your privacy and is committed to protecting the personal data of users accessing our e-commerce platform across India. This Privacy Policy outlines how we collect, store, process, and protect your information when you browse our catalog, make purchases, or utilize customer support.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-base sm:text-lg font-bold text-charcoal">2. Information We Collect</h2>
          <p>We collect information necessary to fulfill your orders and enhance your shopping experience:</p>
          <ul className="list-disc pl-5 space-y-1.5 text-slate-600">
            <li><strong>Contact Details:</strong> Name, delivery postal address, telephone number, and email address.</li>
            <li><strong>Order & Transaction Records:</strong> Purchased items, delivery preferences, and payment method identifiers (note: card numbers and UPI MPINs are processed through certified PCI-DSS compliant gateways and are never stored on our servers).</li>
            <li><strong>Device & Usage Data:</strong> IP address, device type, browser metadata, and browsing patterns to optimize platform speed and prevent fraud.</li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-base sm:text-lg font-bold text-charcoal">3. Purpose and Legal Basis for Processing</h2>
          <p>Your information is utilized strictly for:</p>
          <ul className="list-disc pl-5 space-y-1.5 text-slate-600">
            <li>Dispatching, shipping, and fulfilling doorstep product deliveries currently across Gurugram, Haryana.</li>
            <li>Sending SMS and WhatsApp shipping notifications, tracking links, and electronic tax invoices.</li>
            <li>Facilitating seamless returns, replacements, and refund processing.</li>
            <li>Complying with statutory accounting and tax regulations mandated by the Goods and Services Tax (GST) Council of India.</li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-base sm:text-lg font-bold text-charcoal">4. Sharing with Third Parties</h2>
          <p>
            We do not sell, rent, or trade your personal data to third parties. We share limited, necessary data exclusively with:
          </p>
          <ul className="list-disc pl-5 space-y-1.5 text-slate-600">
            <li><strong>Logistics Partners:</strong> Verified Indian couriers (BlueDart, Delhivery, Shadowfax) strictly to execute doorstep delivery.</li>
            <li><strong>Payment Gateways:</strong> Reserve Bank of India (RBI) licensed payment aggregators for encrypted transaction clearance.</li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-base sm:text-lg font-bold text-charcoal">5. Data Retention & User Rights</h2>
          <p>
            In accordance with Indian law, you have the right to request access to your personal data, rectify inaccuracies, or request the deletion of your account. Inquiries may be directed to our Grievance Officer at <strong>privacy@ssenterprises.in</strong>.
          </p>
        </section>

      </div>

    </div>
  );
};
