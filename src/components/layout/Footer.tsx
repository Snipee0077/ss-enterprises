import React from 'react';
import { useRouter } from '../../router/RouterContext';
import {
  ShieldCheck,
  RotateCcw,
  Truck,
  Headphones,
  Mail,
  MapPin,
  Phone,
  CreditCard,
  QrCode,
  Lock,
} from 'lucide-react';
import { CATEGORIES } from '../../data/categories';

export const Footer: React.FC = () => {
  const { navigate } = useRouter();

  return (
    <footer className="bg-charcoal text-ivory/80 pt-16 pb-12 border-t border-pure-white/10">
      
      {/* 4 Pillars Trust Strip */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 border-b border-pure-white/10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="flex items-center gap-4 p-4 rounded-2xl bg-pure-white/5 border border-pure-white/15">
            <div className="w-12 h-12 rounded-xl bg-gold/20 text-champagne flex items-center justify-center shrink-0">
              <ShieldCheck className="w-6 h-6 text-champagne" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white">100% Original Guarantee</h4>
              <p className="text-xs text-ivory/60 mt-0.5">Directly sourced verified products</p>
            </div>
          </div>

          <div className="flex items-center gap-4 p-4 rounded-2xl bg-pure-white/5 border border-pure-white/15">
            <div className="w-12 h-12 rounded-xl bg-gold/20 text-champagne flex items-center justify-center shrink-0">
              <RotateCcw className="w-6 h-6 text-champagne" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white">7-Day Easy Returns</h4>
              <p className="text-xs text-ivory/60 mt-0.5">Hassle-free doorstep pickup</p>
            </div>
          </div>

          <div className="flex items-center gap-4 p-4 rounded-2xl bg-pure-white/5 border border-pure-white/15">
            <div className="w-12 h-12 rounded-xl bg-gold/20 text-champagne flex items-center justify-center shrink-0">
              <Truck className="w-6 h-6 text-champagne" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white">Free Express Shipping</h4>
              <p className="text-xs text-ivory/60 mt-0.5">Available in Gurugram on orders above ₹499</p>
            </div>
          </div>

          <div className="flex items-center gap-4 p-4 rounded-2xl bg-pure-white/5 border border-pure-white/15">
            <div className="w-12 h-12 rounded-xl bg-gold/20 text-champagne flex items-center justify-center shrink-0">
              <Headphones className="w-6 h-6 text-champagne" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white">Dedicated Support</h4>
              <p className="text-xs text-ivory/60 mt-0.5">Direct helpline: 8285175906</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
          
          {/* Brand & Contact */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-2">
              <span className="text-2xl font-black tracking-tight text-white">
                SS ENTERPRISES
              </span>
              <span className="w-2 h-2 rounded-full bg-gold" />
            </div>
            <p className="text-xs text-ivory/70 max-w-sm leading-relaxed">
              Premier multi-category online shopping destination. Delivering exceptional quality across authentic Indian fashion, cutting-edge electronics, artisanal homeware, and wellness essentials. Delivery currently available in Gurugram.
            </p>

            <div className="pt-2 space-y-2 text-xs text-ivory/80">
              <div className="flex items-center gap-2.5">
                <MapPin className="w-4 h-4 text-champagne shrink-0" />
                <span>SS Plaza, Sector 47, Sohna Road, Gurugram, Haryana 122018</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-champagne shrink-0" />
                <span>8285175906 (Helpline, 9 AM - 9 PM IST)</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-champagne shrink-0" />
                <span>support@ssenterprises.in</span>
              </div>
            </div>
          </div>

          {/* Categories */}
          <div>
            <h5 className="text-xs font-bold uppercase tracking-wider text-white mb-4">
              Marketplace Departments
            </h5>
            <ul className="space-y-2 text-xs">
              {CATEGORIES.slice(0, 7).map((cat) => (
                <li key={cat.id}>
                  <button
                    onClick={() => navigate('/category', { categorySlug: cat.slug })}
                    className="hover:text-white transition-colors text-ivory/70 cursor-pointer"
                  >
                    {cat.name}
                  </button>
                </li>
              ))}
              <li>
                <button
                  onClick={() => navigate('/products')}
                  className="text-champagne-light hover:text-gold transition-colors font-semibold cursor-pointer"
                >
                  All 9 Departments →
                </button>
              </li>
            </ul>
          </div>

          {/* Customer Care */}
          <div>
            <h5 className="text-xs font-bold uppercase tracking-wider text-white mb-4">
              Customer Experience
            </h5>
            <ul className="space-y-2 text-xs text-ivory/70">
              <li>
                <button onClick={() => navigate('/orders')} className="hover:text-white transition-colors cursor-pointer">
                  Track Your Order
                </button>
              </li>
              <li>
                <button onClick={() => navigate('/cart')} className="hover:text-white transition-colors cursor-pointer">
                  Shopping Bag
                </button>
              </li>
              <li>
                <button onClick={() => navigate('/wishlist')} className="hover:text-white transition-colors cursor-pointer">
                  Saved Wishlist
                </button>
              </li>
              <li>
                <button onClick={() => navigate('/account')} className="hover:text-white transition-colors cursor-pointer">
                  My Profile & Addresses
                </button>
              </li>
              <li>
                <button onClick={() => navigate('/faq')} className="hover:text-white transition-colors cursor-pointer">
                  Frequently Asked Questions
                </button>
              </li>
              <li>
                <button onClick={() => navigate('/contact')} className="hover:text-white transition-colors cursor-pointer">
                  Contact Customer Care
                </button>
              </li>
            </ul>
          </div>

          {/* Corporate & Legal */}
          <div>
            <h5 className="text-xs font-bold uppercase tracking-wider text-white mb-4">
              SS Enterprises & Legal
            </h5>
            <ul className="space-y-2 text-xs text-ivory/70">
              <li>
                <button onClick={() => navigate('/about')} className="hover:text-white transition-colors cursor-pointer">
                  About SS Enterprises
                </button>
              </li>
              <li>
                <button onClick={() => navigate('/privacy-policy')} className="hover:text-white transition-colors cursor-pointer">
                  Privacy Policy
                </button>
              </li>
              <li>
                <button onClick={() => navigate('/terms-conditions')} className="hover:text-white transition-colors cursor-pointer">
                  Terms & Conditions
                </button>
              </li>
              <li>
                <button onClick={() => navigate('/signup')} className="hover:text-white transition-colors cursor-pointer">
                  Create Account
                </button>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Payment Bar & Copyright */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 border-t border-pure-white/10">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-ivory/60">
          <div className="flex items-center gap-2">
            <Lock className="w-3.5 h-3.5 text-champagne" />
            <span>256-Bit SSL Encrypted & RBI Guideline Compliant Payments</span>
          </div>

          {/* Payment Methods */}
          <div className="flex items-center gap-3 text-ivory/80 flex-wrap">
            <span className="flex items-center gap-1 font-mono text-[11px] bg-pure-white/5 px-2.5 py-1 rounded-lg border border-pure-white/15">
              <QrCode className="w-3.5 h-3.5 text-champagne" /> UPI / QR
            </span>
            <span className="flex items-center gap-1 font-mono text-[11px] bg-pure-white/5 px-2.5 py-1 rounded-lg border border-pure-white/15">
              <CreditCard className="w-3.5 h-3.5 text-champagne" /> RuPay / Cards
            </span>
            <span className="text-[11px] bg-pure-white/5 px-2.5 py-1 rounded-lg border border-pure-white/15">NetBanking</span>
            <span className="text-[11px] bg-pure-white/5 px-2.5 py-1 rounded-lg border border-pure-white/15">Cash on Delivery</span>
          </div>

          <p className="text-center md:text-right">
            © 2026 SS ENTERPRISES Pvt. Ltd. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};
