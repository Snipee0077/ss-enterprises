import React, { useState } from 'react';
import { ChevronDown, HelpCircle, Package, Truck, RotateCcw, CreditCard, ShieldCheck } from 'lucide-react';
import { BackButton } from '../components/common/BackButton';
import { Breadcrumbs } from '../components/common/Breadcrumbs';

interface FaqItem {
  q: string;
  a: string;
  category: 'orders' | 'shipping' | 'returns' | 'payments' | 'quality';
}

const FAQS: FaqItem[] = [
  // Orders
  {
    category: 'orders',
    q: 'How do I track my order on SS ENTERPRISES?',
    a: 'Once your order is confirmed, you can track it anytime by navigating to "My Orders" in the top navigation or clicking "Track Order" in the announcement bar. You will see real-time updates as your parcel moves from regional fulfillment to doorstep delivery.',
  },
  {
    category: 'orders',
    q: 'Can I modify or cancel an order after placing it?',
    a: 'Orders can be cancelled free of charge within 2 hours of placement before dispatch. Simply visit your Orders page and select "Cancel Order". If already dispatched, you can decline delivery at your doorstep or initiate a 7-day return.',
  },
  // Shipping
  {
    category: 'shipping',
    q: 'Where is delivery currently available and what are the timelines?',
    a: 'SS ENTERPRISES delivery is currently available exclusively in Gurugram, Haryana (covering residential sectors, Cyber City, DLF, Golf Course Road, and Sohna Road - PINs 122001 to 122505). We offer FREE Express Delivery on all orders above ₹499 (nominal ₹49 for orders below ₹499). Deliveries in Gurugram typically arrive within 24 to 48 hours.',
  },
  {
    category: 'shipping',
    q: 'Do you deliver outside Gurugram?',
    a: 'We are currently dedicated to providing hyper-local, rapid doorstep delivery across Gurugram. Expansion to Delhi NCR and additional regions is underway. For special inquiries, call or WhatsApp our team directly at 8285175906.',
  },
  // Returns
  {
    category: 'returns',
    q: 'What is your 7-Day Doorstep Return Policy?',
    a: 'We offer an easy 7-day return and replacement window on eligible items (fashion apparel, footwear, home essentials, and sealed electronics). The item must remain unused with original tags and packaging intact. Our delivery executive will pick it up directly from your doorstep in Gurugram.',
  },
  {
    category: 'returns',
    q: 'How long does a refund take after return pickup?',
    a: 'Once our courier executive collects the item, your refund is initiated immediately. For UPI and NetBanking, funds reflect in 24 hours; for Credit/Debit cards, within 3–5 business days.',
  },
  // Payments
  {
    category: 'payments',
    q: 'Which payment methods are accepted?',
    a: 'We support all major Indian digital payment modes: UPI (Google Pay, PhonePe, Paytm, BHIM, QR scanning), RuPay, Visa, Mastercard, NetBanking across 50+ Indian banks, and Cash on Delivery (COD).',
  },
  {
    category: 'payments',
    q: 'Is Cash on Delivery (COD) available in Gurugram?',
    a: 'Yes! Cash on Delivery is available across all serviceable sectors in Gurugram for orders up to ₹25,000. You can also pay the delivery agent via UPI QR at your doorstep upon arrival.',
  },
  // Quality
  {
    category: 'quality',
    q: 'Are products 100% authentic and original?',
    a: 'Absolutely. SS ENTERPRISES operates a strict anti-counterfeit policy. All sarees, kurtas, and artisanal homeware carry authentic artisan Marks; all tech and audio accessories are 100% BIS certified with original manufacturer warranties.',
  },
];

export const FaqPage: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const filteredFaqs = selectedCategory === 'all'
    ? FAQS
    : FAQS.filter((f) => f.category === selectedCategory);

  const toggleAccordion = (idx: number) => {
    setOpenIndex((prev) => (prev === idx ? null : idx));
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Navigation & Breadcrumbs */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-champagne/50 pb-4">
        <Breadcrumbs items={[{ label: 'Frequently Asked Questions' }]} />
        <BackButton fallback="/" />
      </div>

      {/* Title */}
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <span className="text-xs font-bold uppercase tracking-wider text-gold-deep">
          Help & Customer Assistance
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-charcoal font-['Outfit',sans-serif]">
          Frequently Asked Questions
        </h1>
        <p className="text-xs sm:text-sm text-charcoal-soft">
          Find instant answers to common questions regarding orders, express shipping, returns, and Indian payment methods.
        </p>
      </div>

      {/* Category Tabs */}
      <div className="flex flex-wrap justify-center gap-2">
        {[
          { id: 'all', label: 'All Topics', icon: <HelpCircle className="w-3.5 h-3.5" /> },
          { id: 'orders', label: 'Orders & Tracking', icon: <Package className="w-3.5 h-3.5" /> },
          { id: 'shipping', label: 'Shipping & Delivery', icon: <Truck className="w-3.5 h-3.5" /> },
          { id: 'returns', label: 'Returns & Refunds', icon: <RotateCcw className="w-3.5 h-3.5" /> },
          { id: 'payments', label: 'UPI & Payments', icon: <CreditCard className="w-3.5 h-3.5" /> },
          { id: 'quality', label: 'Authenticity Guarantee', icon: <ShieldCheck className="w-3.5 h-3.5" /> },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setSelectedCategory(tab.id)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
              selectedCategory === tab.id
                ? 'bg-charcoal text-white shadow-xs'
                : 'bg-white border border-champagne/50 text-charcoal hover:border-gold hover:text-gold-deep'
            }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Accordion Container */}
      <div className="bg-white rounded-3xl border border-champagne/50 shadow-xs divide-y divide-champagne/50 overflow-hidden">
        {filteredFaqs.map((faq, idx) => {
          const isOpen = openIndex === idx;

          return (
            <div key={idx} className="transition-colors">
              <button
                type="button"
                onClick={() => toggleAccordion(idx)}
                className="w-full p-5 sm:p-6 text-left flex items-center justify-between gap-4 hover:bg-ivory transition-colors cursor-pointer"
              >
                <span className="text-sm sm:text-base font-bold text-charcoal">
                  {faq.q}
                </span>
                <ChevronDown
                  className={`w-5 h-5 text-charcoal-soft shrink-0 transition-transform duration-200 ${
                    isOpen ? 'rotate-180 text-gold-deep' : ''
                  }`}
                />
              </button>

              {isOpen && (
                <div className="px-5 sm:px-6 pb-6 text-xs sm:text-sm text-slate-600 leading-relaxed animate-in fade-in-50">
                  <p>{faq.a}</p>
                </div>
              )}
            </div>
          );
        })}
      </div>

    </div>
  );
};
