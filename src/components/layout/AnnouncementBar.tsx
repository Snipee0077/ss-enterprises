import React, { useState } from 'react';
import { Phone, Tag, Truck, X } from 'lucide-react';
import { useRouter } from '../../router/RouterContext';

export const AnnouncementBar: React.FC = () => {
  const [isVisible, setIsVisible] = useState(true);
  const { navigate } = useRouter();

  if (!isVisible) return null;

  return (
    <div className="bg-charcoal text-ivory text-xs h-9 px-4 flex items-center justify-between z-40 relative select-none border-b border-charcoal">
      <div className="hidden lg:flex items-center gap-6 text-ivory/85">
        <span className="flex items-center gap-1.5 font-medium">
          <Truck className="w-3.5 h-3.5 text-champagne" />
          Delivery Currently Available in Gurugram · Free Express on ₹499+
        </span>
        <span className="text-white/20">|</span>
        <span className="flex items-center gap-1.5">
          <Phone className="w-3 h-3 text-champagne-light" />
          Helpline: 8285175906
        </span>
      </div>

      <div className="flex-1 lg:flex-initial flex items-center justify-center gap-2 font-medium">
        <span className="flex items-center gap-1.5">
          <Tag className="w-3.5 h-3.5 text-champagne" />
          <span>FESTIVE SALE: Use code <strong className="text-white underline decoration-gold underline-offset-2">SSENTERPRISE20</strong> for 20% off</span>
        </span>
        <button
          onClick={() => navigate('/products')}
          className="ml-2 font-semibold text-champagne-light hover:text-gold transition-colors cursor-pointer underline"
        >
          Shop Deals
        </button>
      </div>

      <div className="flex items-center gap-4 text-ivory/85">
        <button
          onClick={() => navigate('/login')}
          className="hover:text-white font-medium transition-colors cursor-pointer"
        >
          Sign In
        </button>
        <span className="hidden sm:inline-block text-white/20">|</span>
        <button
          onClick={() => navigate('/orders')}
          className="hidden sm:inline-block hover:text-white transition-colors cursor-pointer"
        >
          Track Order
        </button>
        <button
          onClick={() => setIsVisible(false)}
          className="p-1 text-white/60 hover:text-white transition-colors cursor-pointer"
          aria-label="Dismiss banner"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
