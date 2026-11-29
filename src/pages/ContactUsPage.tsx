import React, { useState } from 'react';
import { useNotification } from '../context/NotificationContext';
import { BackButton } from '../components/common/BackButton';
import { Breadcrumbs } from '../components/common/Breadcrumbs';
import {
  Phone,
  Mail,
  MapPin,
  Clock,
  MessageSquare,
  CheckCircle2,
  Send,
} from 'lucide-react';

export const ContactUsPage: React.FC = () => {
  const { showToast } = useNotification();
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    orderNumber: '',
    subject: 'Order & Delivery Inquiry',
    message: '',
  });
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) {
      showToast('Please fill in all required fields', 'error');
      return;
    }
    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data?.error || 'Failed to submit inquiry');
      }
      setIsSubmitted(true);
      showToast('Inquiry submitted! Our support team will respond within 4 business hours.', 'success');
    } catch (err: any) {
      showToast(err?.message || 'Could not submit inquiry', 'error');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Navigation & Breadcrumbs */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-champagne/50 pb-4">
        <Breadcrumbs items={[{ label: 'Contact Us' }]} />
        <BackButton fallback="/" />
      </div>
      
      {/* Title */}
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <span className="text-xs font-bold uppercase tracking-wider text-gold-deep">
          24/7 Dedicated Support
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-charcoal font-['Outfit',sans-serif]">
          We Are Here to Help You
        </h1>
        <p className="text-xs sm:text-sm text-charcoal-soft">
          Have a question about your order, return status, or product details? Reach out to our customer care team anytime.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Column: Direct Support Channels (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-3xl border border-champagne/50 p-6 sm:p-8 shadow-xs space-y-6">
            <h3 className="text-base font-bold text-charcoal border-b border-champagne/50 pb-3">
              Direct Contact Channels
            </h3>

            <div className="space-y-4 text-xs">
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-champagne-light text-gold-deep flex items-center justify-center shrink-0">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-charcoal text-sm">Direct Customer Helpline</h4>
                  <p className="font-mono font-bold text-gold-deep mt-0.5">8285175906</p>
                  <p className="text-charcoal-soft text-[11px] mt-0.5">Monday to Sunday, 9:00 AM – 9:00 PM IST</p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-gold/15 text-gold-deep flex items-center justify-center shrink-0">
                  <MessageSquare className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-charcoal text-sm">WhatsApp Support</h4>
                  <p className="font-mono font-bold text-gold-deep mt-0.5">+91 8285175906</p>
                  <p className="text-charcoal-soft text-[11px] mt-0.5">Instant automated status & agent chat</p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-champagne-light text-gold-deep flex items-center justify-center shrink-0">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-charcoal text-sm">Email Inquiries</h4>
                  <p className="font-mono font-semibold text-charcoal mt-0.5">support@ssenterprises.in</p>
                  <p className="text-charcoal-soft text-[11px] mt-0.5">Average response time: 2-4 hours</p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-800 flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-charcoal text-sm">Corporate Office & Fulfillment</h4>
                  <p className="text-slate-600 mt-0.5 leading-relaxed">
                    SS ENTERPRISES Pvt. Ltd.<br />
                    SS Plaza, Sector 47, Sohna Road,<br />
                    Gurugram, Haryana 122018, India
                  </p>
                </div>
              </div>
            </div>

            {/* Delivery Service Area Notice */}
            <div className="p-4 rounded-2xl bg-champagne-light border border-champagne/50 text-xs space-y-1">
              <span className="font-bold text-gold-deep block text-[11px] uppercase tracking-wider flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5" />
                Serviceable Delivery Area
              </span>
              <p className="text-charcoal font-semibold">
                Delivery currently available in Gurugram, Haryana.
              </p>
              <p className="text-[11px] text-charcoal-soft">
                Fast doorstep fulfillment across all Gurugram PIN codes (122001 - 122505) with Same-Day and 24h Express options.
              </p>
            </div>

            {/* Statutory Grievance Redressal Officer */}
            <div className="p-4 rounded-2xl bg-ivory border border-champagne/50 text-xs space-y-1">
              <span className="font-bold text-charcoal block text-[11px] uppercase tracking-wider">
                Grievance Redressal Officer
              </span>
              <p className="text-slate-600">Officer Name: <strong>Vikram Sen</strong></p>
              <p className="text-slate-600">Email: grievance@ssenterprises.in</p>
              <p className="text-[10px] text-charcoal-soft pt-1">
                As per Indian Information Technology Act & Consumer Protection (E-Commerce) Rules.
              </p>
            </div>
          </div>
        </div>

        {/* Right Column: Contact Inquiry Form (7 cols) */}
        <div className="lg:col-span-7">
          <div className="bg-white rounded-3xl border border-champagne/50 p-6 sm:p-8 shadow-xs">
            <h3 className="text-base font-bold text-charcoal mb-1">Send Us a Direct Message</h3>
            <p className="text-xs text-charcoal-soft mb-6">
              Fill in your details below and our customer experience desk will get back to you promptly.
            </p>

            {isSubmitted ? (
              <div className="p-8 text-center space-y-4">
                <div className="w-14 h-14 rounded-full bg-gold/20 text-gold-deep flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h4 className="text-lg font-bold text-charcoal">Message Received!</h4>
                <p className="text-xs text-slate-600 max-w-sm mx-auto">
                  Thank you for reaching out to SS ENTERPRISES. Ticket <strong>#TK-{Math.floor(10000 + Math.random() * 90000)}</strong> has been opened.
                </p>
                <button
                  onClick={() => setIsSubmitted(false)}
                  className="px-4 py-2 bg-charcoal text-white text-xs font-semibold rounded-xl hover:bg-gold-deep transition-colors"
                >
                  Send Another Inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Your Full Name *</label>
                    <input
                      type="text"
                      required
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="e.g. Rahul Sharma"
                      className="w-full px-3.5 py-2.5 bg-ivory border border-champagne/50 rounded-xl text-charcoal focus:outline-none focus:ring-2 focus:ring-gold/20 focus:border-gold"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Email Address *</label>
                    <input
                      type="email"
                      required
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="e.g. rahul.sharma@example.com"
                      className="w-full px-3.5 py-2.5 bg-ivory border border-champagne/50 rounded-xl text-charcoal focus:outline-none focus:ring-2 focus:ring-gold/20 focus:border-gold"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Mobile Phone Number</label>
                    <input
                      type="tel"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      placeholder="+91 8285175906"
                      className="w-full px-3.5 py-2.5 bg-ivory border border-champagne/50 rounded-xl text-charcoal focus:outline-none focus:ring-2 focus:ring-gold/20 focus:border-gold"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Order Number (Optional)</label>
                    <input
                      type="text"
                      value={form.orderNumber}
                      onChange={(e) => setForm({ ...form, orderNumber: e.target.value })}
                      placeholder="e.g. SSE-2026-98214"
                      className="w-full px-3.5 py-2.5 bg-ivory border border-champagne/50 rounded-xl text-charcoal focus:outline-none focus:ring-2 focus:ring-gold/20 focus:border-gold"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Inquiry Topic</label>
                  <select
                    value={form.subject}
                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-ivory border border-champagne/50 rounded-xl text-charcoal focus:outline-none focus:ring-2 focus:ring-gold/20 focus:border-gold"
                  >
                    <option value="Order & Delivery Inquiry">Order & Delivery Status</option>
                    <option value="Returns & Refunds">Returns, Replacements & Refunds</option>
                    <option value="Product Authenticity">Product Quality & Authenticity</option>
                    <option value="Payment & Invoicing">Payment & Invoicing</option>
                    <option value="Seller Onboarding">Become a Seller on SS Enterprises</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Message Details *</label>
                  <textarea
                    required
                    rows={4}
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder="Describe your inquiry in detail..."
                    className="w-full px-3.5 py-2.5 bg-ivory border border-champagne/50 rounded-xl text-charcoal focus:outline-none focus:ring-2 focus:ring-gold/20 focus:border-gold resize-none"
                  />
                </div>

                <button
                  type="submit"
                  className="px-6 py-3 bg-charcoal hover:bg-gold-deep text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-md transition-all flex items-center gap-2 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Submit Support Inquiry</span>
                </button>
              </form>
            )}
          </div>
        </div>

      </div>

    </div>
  );
};
