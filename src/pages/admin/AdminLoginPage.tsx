import React, { useState } from 'react';
import { useRouter } from '../../router/RouterContext';
import { useAdminAuth } from '../../context/AdminAuthContext';
import { BackButton } from '../../components/common/BackButton';
import { Breadcrumbs } from '../../components/common/Breadcrumbs';
import { Shield, Lock, Eye, EyeOff, AlertTriangle, Key, ArrowRight, ShieldCheck } from 'lucide-react';

export const AdminLoginPage: React.FC = () => {
  const { navigate } = useRouter();
  const { adminLogin, isAdminAuthenticated } = useAdminAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // If already authenticated, redirect to /admin
  React.useEffect(() => {
    if (isAdminAuthenticated) {
      navigate('/admin');
    }
  }, [isAdminAuthenticated, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    const res = await adminLogin(email, password);
    if (res.success) {
      navigate('/admin');
    } else {
      setErrorMessage(res.message || 'Invalid administrator credentials');
    }
  };

  // Quick fill removed for production security: owner enters credentials manually

  return (
    <div className="min-h-[85vh] flex flex-col items-center justify-center px-4 py-8 bg-ivory text-charcoal relative overflow-hidden">
      {/* Delicate Ambient Lighting Effects */}
      <div 
        aria-hidden="true" 
        className="absolute top-1/4 right-1/4 w-[450px] h-[450px] bg-gradient-to-br from-champagne/25 to-transparent rounded-full blur-3xl pointer-events-none" 
      />

      {/* Top back button */}
      <div className="max-w-md w-full mb-4 flex items-center justify-between relative z-10">
        <BackButton fallback="/" label="Return to Boutique" />
        <Breadcrumbs items={[{ label: 'Executive Sign In' }]} />
      </div>

      <div className="max-w-md w-full bg-white rounded-3xl border border-champagne/80 shadow-[0_10px_35px_rgba(169,149,120,0.12)] p-6 sm:p-10 space-y-6 relative z-10">
        
        {/* Top Accent Bar */}
        <div className="absolute top-0 left-12 right-12 h-1 bg-gradient-to-r from-transparent via-gold to-transparent rounded-full" />

        {/* Header with Luxury Monogram */}
        <div className="text-center space-y-3">
          <div className="w-20 h-20 rounded-full p-1 bg-gradient-to-br from-champagne via-gold to-gold-deep shadow-[0_0_20px_rgba(216,197,165,0.3)] mx-auto">
            <img
              src="/assets/aistudio/Luxurious_Gold_SS_Enterprises_Emblem_30ff6c3a.png"
              alt="SS Enterprises Emblem"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover rounded-full"
            />
          </div>
          <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-gold block">
            SINGLE-OWNER ENTERPRISE CONSOLE
          </span>
          <h1 className="text-2xl sm:text-3xl font-luxury-serif font-bold text-charcoal">
            Private Executive Portal
          </h1>
          <p className="text-xs text-charcoal-soft font-light">
            Authorized administrator access only. Manage products, catalog pricing, inventory, and payment channels.
          </p>
        </div>

        {/* Security Alert Notice */}
        <div className="p-3.5 rounded-2xl bg-ivory border border-champagne/60 text-xs text-charcoal flex items-start gap-3">
          <ShieldCheck className="w-4 h-4 text-gold shrink-0 mt-0.5" />
          <div className="leading-snug">
            <p className="font-bold text-charcoal">Restricted Owner Console:</p>
            <p className="text-[11px] text-charcoal-soft mt-0.5">
              Public registration disabled. Only the designated SS ENTERPRISES master account has execution privileges.
            </p>
          </div>
        </div>

        {/* Security Notice */}
        <div className="p-3.5 rounded-2xl bg-ivory border border-champagne/60 text-xs text-charcoal-soft">
          Restricted to authorized <strong className="text-charcoal">SS ENTERPRISES</strong> store owner.
        </div>

        {errorMessage && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
            {errorMessage}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-charcoal-soft mb-1.5">
              Administrator Email *
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@ssenterprises.in"
              className="w-full px-4 py-3 bg-ivory border border-champagne/70 rounded-xl text-charcoal focus:outline-none focus:ring-2 focus:ring-gold/30 focus:border-gold text-xs font-mono"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-charcoal-soft mb-1.5">
              Master Password *
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full px-4 py-3 bg-ivory border border-champagne/70 rounded-xl text-charcoal focus:outline-none focus:ring-2 focus:ring-gold/30 focus:border-gold text-xs pr-11 font-mono"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-charcoal-soft hover:text-charcoal cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4 text-gold" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3.5 px-6 bg-charcoal hover:bg-[#383838] text-ivory font-semibold text-xs uppercase tracking-[0.2em] rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer border border-gold/40 animate-gold-shimmer hover:shadow-[0_4px_20px_rgba(169,149,120,0.25)]"
          >
            <Lock className="w-4 h-4 text-champagne" />
            <span>Verify & Enter Private Console</span>
            <ArrowRight className="w-4 h-4 text-champagne" />
          </button>
        </form>

        {/* Storefront return */}
        <div className="text-center pt-2 border-t border-champagne-light/60">
          <button
            onClick={() => navigate('/')}
            className="text-xs text-charcoal-soft hover:text-charcoal font-medium cursor-pointer transition-colors"
          >
            &larr; Return to Customer Boutique
          </button>
        </div>

      </div>
    </div>
  );
};

