import React, { useState, useEffect } from 'react';
import { useRouter } from '../router/RouterContext';
import { useAuth } from '../context/AuthContext';
import { useAdminAuth } from '../context/AdminAuthContext';
import { useNotification } from '../context/NotificationContext';
import { BackButton } from '../components/common/BackButton';
import { Breadcrumbs } from '../components/common/Breadcrumbs';
import {
  Eye,
  EyeOff,
  ShieldCheck,
  Lock,
  ArrowRight,
  User,
  Sparkles,
  ShoppingBag,
  CheckCircle2,
  KeyRound,
  Shield,
  HelpCircle,
} from 'lucide-react';

interface LoginPageProps {
  initialMode?: 'login' | 'signup';
}

export const LoginPage: React.FC<LoginPageProps> = ({ initialMode = 'login' }) => {
  const { navigate, goBack } = useRouter();
  const { login: customerLogin, signup: customerSignup } = useAuth();
  const { adminLogin } = useAdminAuth();
  const { showToast } = useNotification();

  // Mode: 'login' or 'signup'
  const [authMode, setAuthMode] = useState<'login' | 'signup'>(initialMode);

  // Customer Login Form State
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  // Registration Form State
  const [signupName, setSignupName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPhone, setSignupPhone] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [signupConfirmPassword, setSignupConfirmPassword] = useState('');
  const [showSignupPassword, setShowSignupPassword] = useState(false);

  // Admin Mode Toggle (Discreet Luxury Drawer/Tab)
  const [isAdminMode, setIsAdminMode] = useState(false);
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [showAdminPassword, setShowAdminPassword] = useState(false);
  const [adminError, setAdminError] = useState('');

  // Forgot Password Modal State
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetSent, setResetSent] = useState(false);

  // Sync mode if initialMode prop changes
  useEffect(() => {
    setAuthMode(initialMode);
  }, [initialMode]);

  // Handle Customer Login
  const handleCustomerLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEmail.trim() || !loginPassword.trim()) {
      showToast('Please enter both email and password', 'error');
      return;
    }
    const success = await customerLogin(loginEmail.trim(), loginPassword);
    if (success) {
      navigate('/account');
    }
  };

  // Handle Customer Registration
  const handleCustomerSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!signupName.trim() || !signupEmail.trim() || !signupPassword.trim()) {
      showToast('Please fill in all required fields', 'error');
      return;
    }
    if (signupPassword !== signupConfirmPassword) {
      showToast('Passwords do not match', 'error');
      return;
    }
    if (signupPassword.length < 6) {
      showToast('Password must be at least 6 characters long', 'error');
      return;
    }
    const success = await customerSignup(
      signupName.trim(),
      signupEmail.trim(),
      signupPassword,
      signupPhone.trim() || '+91 8285175906'
    );
    if (success) {
      navigate('/account');
    }
  };

  // Handle Admin Login
  const handleAdminSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdminError('');
    const res = await adminLogin(adminEmail.trim(), adminPassword);
    if (res.success) {
      navigate('/admin');
    } else {
      setAdminError(res.message || 'Invalid administrator credentials');
    }
  };

  // Continue as Guest Handler
  const handleContinueAsGuest = () => {
    showToast('Welcome, guest patron. You may browse and curate items freely.', 'info');
    navigate('/products');
  };

  // One-Click Demo Shopper Credentials
  const handleOneClickShopper = async () => {
    if (authMode === 'login') {
      setLoginEmail('rahul.sharma@example.com');
      setLoginPassword('DemoPass2026!');
      const ok = await customerLogin('rahul.sharma@example.com', 'DemoPass2026!');
      if (ok) navigate('/account');
    } else {
      setSignupName('Priya Patel');
      setSignupEmail('priya.patel@example.com');
      setSignupPhone('+91 8285175906');
      setSignupPassword('DemoPass2026!');
      setSignupConfirmPassword('DemoPass2026!');
      const ok = await customerSignup('Priya Patel', 'priya.patel@example.com', 'DemoPass2026!', '+91 8285175906');
      if (ok) navigate('/account');
    }
  };

  // One-Click Store Owner
  const handleOneClickOwner = async () => {
    setIsAdminMode(true);
    setAdminEmail('admin@ssenterprises.in');
    setAdminPassword('SSAdmin@2026');
    const res = await adminLogin('admin@ssenterprises.in', 'SSAdmin@2026');
    if (res.success) {
      navigate('/admin');
    }
  };

  // Reset Password Handler
  const handleResetPassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetEmail || !resetEmail.includes('@')) {
      showToast('Please provide a valid registered email', 'error');
      return;
    }
    setResetSent(true);
    showToast(`Confidential verification link and OTP sent to ${resetEmail}`, 'success');
  };

  return (
    <div className="min-h-[85vh] bg-ivory text-charcoal py-8 sm:py-12 px-4 sm:px-6 lg:px-8 flex flex-col justify-center relative overflow-hidden">
      
      {/* Delicate Ambient Lighting Effects */}
      <div 
        aria-hidden="true" 
        className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-gradient-to-br from-champagne/25 to-transparent rounded-full blur-3xl pointer-events-none -translate-y-1/2" 
      />
      <div 
        aria-hidden="true" 
        className="absolute bottom-0 right-1/4 w-[600px] h-[600px] bg-gradient-to-tl from-gold/15 via-champagne/10 to-transparent rounded-full blur-3xl pointer-events-none translate-y-1/3" 
      />

      <div className="max-w-6xl w-full mx-auto relative z-10">
        
        {/* Navigation & Breadcrumbs Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-6 mb-8 border-b border-champagne-light/80">
          <Breadcrumbs
            items={[
              { label: authMode === 'login' ? 'Patron Sign In' : 'Establish Membership' },
            ]}
          />
          <div className="flex items-center gap-3">
            <BackButton fallback="/" label="Return to Boutique" />
            <button
              type="button"
              onClick={handleContinueAsGuest}
              className="text-xs font-semibold text-charcoal-soft hover:text-charcoal transition-colors flex items-center gap-1 cursor-pointer px-3 py-1.5 rounded-lg border border-champagne/60 hover:border-gold bg-white/60"
            >
              <span>Explore as Guest</span>
              <ArrowRight className="w-3 h-3 text-gold" />
            </button>
          </div>
        </div>

        {/* Main 2-Column Luxury Presentation Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          
          {/* ================= LEFT COLUMN: EDITORIAL BRAND SHOWCASE ================= */}
          <div className="lg:col-span-5 flex flex-col justify-between bg-gradient-to-b from-[#1C1A17] to-[#12110F] text-ivory rounded-3xl p-8 sm:p-10 shadow-2xl border border-gold/30 relative overflow-hidden group">
            
            {/* Subtle Luxury Pattern / Sheen Overlay */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(169,149,120,0.25),transparent_70%)] pointer-events-none" />
            <div className="absolute -right-24 -bottom-24 w-80 h-80 rounded-full bg-champagne/5 blur-2xl pointer-events-none" />

            <div className="relative z-10 space-y-8">
              
              {/* Brand Crown & Monogram Emblem */}
              <div className="space-y-6 text-center lg:text-left">
                <div className="relative inline-block mx-auto lg:mx-0">
                  <div className="w-28 h-28 sm:w-36 sm:h-36 rounded-full p-1 bg-gradient-to-br from-champagne via-gold to-gold-deep shadow-[0_0_35px_rgba(216,197,165,0.25)] mx-auto lg:mx-0">
                    <img
                      src="/assets/aistudio/Luxurious_Gold_SS_Enterprises_Emblem_30ff6c3a.png"
                      alt="SS ENTERPRISES Luxury Emblem"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover rounded-full shadow-inner transform transition-transform duration-700 group-hover:scale-105"
                    />
                  </div>
                  <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 lg:translate-x-0 lg:left-6 px-3 py-0.5 rounded-full bg-[#1C1A17] border border-gold/50 text-[10px] tracking-[0.2em] uppercase font-bold text-champagne shadow-md whitespace-nowrap">
                    HAUTE E-COMMERCE
                  </div>
                </div>

                <div className="space-y-2 pt-2">
                  <span className="text-xs uppercase tracking-[0.35em] text-champagne font-semibold block">
                    SS ENTERPRISES
                  </span>
                  <h2 className="text-2xl sm:text-3xl lg:text-4xl font-luxury-serif font-normal text-ivory leading-tight tracking-wide">
                    Everything You Need.<br />
                    <span className="italic font-luxury-serif text-champagne">All in One Place.</span>
                  </h2>
                  <p className="text-xs sm:text-sm text-champagne leading-relaxed max-w-md mx-auto lg:mx-0 pt-1 font-light">
                    Step into an exclusive multi-category marketplace curating authentic Indian craftsmanship, premier apparel, artisanal homeware, and certified technology.
                  </p>
                </div>
              </div>

              {/* Quiet Luxury Pillars */}
              <div className="space-y-4 pt-4 border-t border-gold/25 text-xs">
                <div className="flex items-start gap-3.5">
                  <div className="w-8 h-8 rounded-xl bg-[#282520] border border-gold/30 flex items-center justify-center shrink-0 text-champagne">
                    <ShieldCheck className="w-4 h-4 text-champagne" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-ivory tracking-wide text-xs">100% Verified Authenticity</h4>
                    <p className="text-[11px] text-ivory/75 leading-relaxed">
                      Every textile, accessory, and gadget is rigorously audited for genuine provenance and BIS certification.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-8 h-8 rounded-xl bg-[#282520] border border-gold/30 flex items-center justify-center shrink-0 text-champagne">
                    <ShoppingBag className="w-4 h-4 text-champagne" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-ivory tracking-wide text-xs">Discreet Gurugram White-Glove Shipping</h4>
                    <p className="text-[11px] text-ivory/75 leading-relaxed">
                      Complimentary express dispatch across Gurugram on orders above ₹499.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-8 h-8 rounded-xl bg-[#282520] border border-gold/30 flex items-center justify-center shrink-0 text-champagne">
                    <Lock className="w-4 h-4 text-champagne" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-ivory tracking-wide text-xs">Private & Encrypted Security</h4>
                    <p className="text-[11px] text-ivory/75 leading-relaxed">
                      Your identity, order records, and payment credentials are kept strictly confidential.
                    </p>
                  </div>
                </div>
              </div>

            </div>

            {/* Bottom Proof Quote */}
            <div className="relative z-10 pt-6 mt-6 border-t border-gold/20 flex items-center justify-between text-[11px] text-charcoal-soft/70">
              <span className="tracking-widest uppercase text-[10px] text-champagne">Est. MMXXVI · Bengaluru</span>
              <span className="font-luxury-serif italic text-sm text-champagne">Crafted for discerning tastes</span>
            </div>

          </div>

          {/* ================= RIGHT COLUMN: QUIET LUXURY AUTH PANEL ================= */}
          <div className="lg:col-span-7 flex flex-col justify-center">
            <div className="bg-white rounded-3xl border border-champagne/70 p-6 sm:p-10 shadow-[0_10px_35px_rgba(169,149,120,0.12)] relative">
              
              {/* Top Accent Bar */}
              <div className="absolute top-0 left-12 right-12 h-1 bg-gradient-to-r from-transparent via-gold to-transparent rounded-full" />

              {/* Mode Header & Subtitle */}
              <div className="text-center pb-6">
                <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-gold block mb-1">
                  {isAdminMode ? 'CONFIDENTIAL PORTAL' : 'PRIVATE MEMBERSHIP'}
                </span>
                <h1 className="text-2xl sm:text-3xl font-luxury-serif font-bold text-charcoal tracking-wide">
                  {isAdminMode
                    ? 'Administrator Access'
                    : authMode === 'login'
                    ? 'Welcome Back'
                    : 'Establish Your Membership'}
                </h1>
                <p className="text-xs text-charcoal-soft mt-1.5 font-light">
                  {isAdminMode
                    ? 'Enter authorized single-owner credentials to access operations'
                    : authMode === 'login'
                    ? 'Please present your registered credentials to enter your private suite'
                    : 'Create your personalized profile to track orders and save curated selections'}
                </p>
              </div>

              {/* Mode Tabs (Login vs. Sign Up) */}
              {!isAdminMode && (
                <div className="flex p-1 bg-ivory rounded-2xl border border-champagne/60 mb-6 relative">
                  <button
                    type="button"
                    onClick={() => setAuthMode('login')}
                    className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-semibold tracking-wider transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer ${
                      authMode === 'login'
                        ? 'bg-white text-charcoal shadow-xs font-bold border border-champagne/40'
                        : 'text-charcoal-soft hover:text-charcoal'
                    }`}
                  >
                    <User className="w-3.5 h-3.5 text-gold" />
                    <span>Member Sign In</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setAuthMode('signup')}
                    className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-semibold tracking-wider transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer ${
                      authMode === 'signup'
                        ? 'bg-white text-charcoal shadow-xs font-bold border border-champagne/40'
                        : 'text-charcoal-soft hover:text-charcoal'
                    }`}
                  >
                    <Sparkles className="w-3.5 h-3.5 text-gold" />
                    <span>Create Membership</span>
                  </button>
                </div>
              )}

              {/* Instant Evaluation Demo Access Banner */}
              {/* ================= VIEW 1: MEMBER LOGIN ================= */}
              {!isAdminMode && authMode === 'login' && (
                <form onSubmit={handleCustomerLogin} className="space-y-4 text-xs animate-in fade-in duration-300">
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-charcoal-soft mb-1.5">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      placeholder="patron@example.com"
                      className="w-full px-4 py-3 bg-ivory border border-champagne/70 rounded-xl text-charcoal placeholder:text-charcoal-soft/70 focus:outline-none focus:ring-2 focus:ring-gold/30 focus:border-gold transition-all text-xs"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-[11px] font-bold uppercase tracking-wider text-charcoal-soft">
                        Password *
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setResetEmail(loginEmail);
                          setShowForgotPassword(true);
                        }}
                        className="text-gold hover:text-charcoal font-semibold text-[11px] cursor-pointer hover:underline transition-colors"
                      >
                        Forgot Password?
                      </button>
                    </div>
                    <div className="relative">
                      <input
                        type={showLoginPassword ? 'text' : 'password'}
                        required
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        placeholder="••••••••••••"
                        className="w-full px-4 py-3 bg-ivory border border-champagne/70 rounded-xl text-charcoal placeholder:text-charcoal-soft/70 focus:outline-none focus:ring-2 focus:ring-gold/30 focus:border-gold transition-all text-xs pr-11"
                      />
                      <button
                        type="button"
                        onClick={() => setShowLoginPassword((v) => !v)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-charcoal-soft hover:text-charcoal transition-colors cursor-pointer"
                        title={showLoginPassword ? 'Hide password' : 'Show password'}
                      >
                        {showLoginPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4 text-gold" />}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <label className="flex items-center gap-2 cursor-pointer text-charcoal-soft text-xs">
                      <input
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        className="rounded border-champagne text-charcoal focus:ring-gold"
                      />
                      <span>Keep me recognized on this device</span>
                    </label>
                  </div>

                  {/* Primary Submit Button with Gold Shimmer */}
                  <button
                    type="submit"
                    className="w-full py-3.5 px-6 bg-charcoal hover:bg-[#383838] text-ivory font-semibold text-xs uppercase tracking-[0.2em] rounded-xl shadow-md transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer border border-gold/40 animate-gold-shimmer hover:shadow-[0_4px_20px_rgba(169,149,120,0.25)]"
                  >
                    <span>Sign In to Boutique</span>
                    <ArrowRight className="w-4 h-4 text-champagne" />
                  </button>

                  {/* Guest Continue Alternate */}
                  <div className="pt-2 text-center">
                    <button
                      type="button"
                      onClick={handleContinueAsGuest}
                      className="text-xs text-charcoal-soft hover:text-charcoal transition-colors py-1 cursor-pointer font-medium hover:underline inline-flex items-center gap-1.5"
                    >
                      <span>Prefer to browse without an account?</span>
                      <span className="font-bold text-gold">Continue as Guest &rarr;</span>
                    </button>
                  </div>
                </form>
              )}

              {/* ================= VIEW 2: MEMBER REGISTRATION ================= */}
              {!isAdminMode && authMode === 'signup' && (
                <form onSubmit={handleCustomerSignup} className="space-y-3.5 text-xs animate-in fade-in duration-300">
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-charcoal-soft mb-1">
                      Full Legal Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={signupName}
                      onChange={(e) => setSignupName(e.target.value)}
                      placeholder="e.g. Priya Patel"
                      className="w-full px-4 py-2.5 bg-ivory border border-champagne/70 rounded-xl text-charcoal placeholder:text-charcoal-soft/70 focus:outline-none focus:ring-2 focus:ring-gold/30 focus:border-gold transition-all text-xs"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-charcoal-soft mb-1">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        required
                        value={signupEmail}
                        onChange={(e) => setSignupEmail(e.target.value)}
                        placeholder="priya.patel@example.com"
                        className="w-full px-4 py-2.5 bg-ivory border border-champagne/70 rounded-xl text-charcoal placeholder:text-charcoal-soft/70 focus:outline-none focus:ring-2 focus:ring-gold/30 focus:border-gold transition-all text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-charcoal-soft mb-1">
                        Mobile Phone (Optional)
                      </label>
                      <input
                        type="tel"
                        value={signupPhone}
                        onChange={(e) => setSignupPhone(e.target.value)}
                        placeholder="+91 8285175906"
                        className="w-full px-4 py-2.5 bg-ivory border border-champagne/70 rounded-xl text-charcoal placeholder:text-charcoal-soft/70 focus:outline-none focus:ring-2 focus:ring-gold/30 focus:border-gold transition-all text-xs"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-charcoal-soft mb-1">
                        Create Password *
                      </label>
                      <div className="relative">
                        <input
                          type={showSignupPassword ? 'text' : 'password'}
                          required
                          value={signupPassword}
                          onChange={(e) => setSignupPassword(e.target.value)}
                          placeholder="Min. 6 characters"
                          className="w-full px-4 py-2.5 bg-ivory border border-champagne/70 rounded-xl text-charcoal placeholder:text-charcoal-soft/70 focus:outline-none focus:ring-2 focus:ring-gold/30 focus:border-gold transition-all text-xs pr-10"
                        />
                        <button
                          type="button"
                          onClick={() => setShowSignupPassword((v) => !v)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-charcoal-soft hover:text-charcoal cursor-pointer"
                        >
                          {showSignupPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5 text-gold" />}
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-charcoal-soft mb-1">
                        Confirm Password *
                      </label>
                      <input
                        type={showSignupPassword ? 'text' : 'password'}
                        required
                        value={signupConfirmPassword}
                        onChange={(e) => setSignupConfirmPassword(e.target.value)}
                        placeholder="Re-enter password"
                        className="w-full px-4 py-2.5 bg-ivory border border-champagne/70 rounded-xl text-charcoal placeholder:text-charcoal-soft/70 focus:outline-none focus:ring-2 focus:ring-gold/30 focus:border-gold transition-all text-xs"
                      />
                    </div>
                  </div>

                  <p className="text-[11px] text-charcoal-soft leading-relaxed pt-1">
                    By registering, you agree to the SS ENTERPRISES{' '}
                    <button
                      type="button"
                      onClick={() => navigate('/terms-conditions')}
                      className="text-gold underline hover:text-charcoal"
                    >
                      Terms of Service
                    </button>{' '}
                    and{' '}
                    <button
                      type="button"
                      onClick={() => navigate('/privacy-policy')}
                      className="text-gold underline hover:text-charcoal"
                    >
                      Privacy Charter
                    </button>.
                  </p>

                  {/* Primary Submit Button with Gold Shimmer */}
                  <button
                    type="submit"
                    className="w-full py-3.5 px-6 bg-charcoal hover:bg-[#383838] text-ivory font-semibold text-xs uppercase tracking-[0.2em] rounded-xl shadow-md transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer border border-gold/40 animate-gold-shimmer hover:shadow-[0_4px_20px_rgba(169,149,120,0.25)]"
                  >
                    <span>Establish Member Profile</span>
                    <ArrowRight className="w-4 h-4 text-champagne" />
                  </button>

                  <div className="pt-1 text-center">
                    <button
                      type="button"
                      onClick={() => setAuthMode('login')}
                      className="text-xs text-charcoal-soft hover:text-charcoal transition-colors py-1 cursor-pointer font-medium"
                    >
                      Already a registered patron?{' '}
                      <span className="font-bold text-gold hover:underline">Sign In</span>
                    </button>
                  </div>
                </form>
              )}

              {/* ================= VIEW 3: DISCREET ADMIN PORTAL ================= */}
              {false && isAdminMode && (
                <form onSubmit={handleAdminSubmit} className="space-y-4 text-xs animate-in fade-in duration-300">
                  {adminError && (
                    <div className="p-3 bg-rose-50 text-rose-700 text-xs rounded-xl flex items-center gap-2 border border-rose-200">
                      <Shield className="w-4 h-4 shrink-0 text-rose-600" />
                      <span>{adminError}</span>
                    </div>
                  )}

                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-charcoal-soft mb-1.5">
                      Administrator Identifier *
                    </label>
                    <input
                      type="email"
                      required
                      value={adminEmail}
                      onChange={(e) => setAdminEmail(e.target.value)}
                      placeholder="admin@ssenterprises.in"
                      className="w-full px-4 py-3 bg-ivory border border-champagne/70 rounded-xl text-charcoal focus:outline-none focus:ring-2 focus:ring-gold/30 focus:border-gold text-xs font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-charcoal-soft mb-1.5">
                      Master Key Secret *
                    </label>
                    <div className="relative">
                      <input
                        type={showAdminPassword ? 'text' : 'password'}
                        required
                        value={adminPassword}
                        onChange={(e) => setAdminPassword(e.target.value)}
                        placeholder="••••••••••••"
                        className="w-full px-4 py-3 bg-ivory border border-champagne/70 rounded-xl text-charcoal focus:outline-none focus:ring-2 focus:ring-gold/30 focus:border-gold text-xs pr-11 font-mono"
                      />
                      <button
                        type="button"
                        onClick={() => setShowAdminPassword((v) => !v)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-charcoal-soft hover:text-charcoal cursor-pointer"
                      >
                        {showAdminPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4 text-gold" />}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3.5 px-6 bg-charcoal hover:bg-[#383838] text-ivory font-semibold text-xs uppercase tracking-[0.2em] rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer border border-gold/40 animate-gold-shimmer"
                  >
                    <Lock className="w-4 h-4 text-champagne" />
                    <span>Authorize & Access Private Console</span>
                    <ArrowRight className="w-4 h-4 text-champagne" />
                  </button>

                  <div className="pt-2 text-center">
                    <button
                      type="button"
                      onClick={() => setIsAdminMode(false)}
                      className="text-xs text-charcoal-soft hover:text-charcoal transition-colors py-1 cursor-pointer font-medium hover:underline"
                    >
                      &larr; Return to Patron Member Portal
                    </button>
                  </div>
                </form>
              )}

              {/* Session Security Footer */}
              <div className="mt-8 pt-4 border-t border-champagne-light/60 flex items-center justify-between text-[11px] text-charcoal-soft">
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-gold" />
                  <span>256-Bit SSL Encrypted Session</span>
                </div>
                <span className="font-mono text-charcoal-soft/70">SS ENTERPRISES</span>
              </div>

            </div>
          </div>

        </div>

      </div>

      {/* ================= FORGOT PASSWORD LUXURY MODAL ================= */}
      {showForgotPassword && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
            onClick={() => {
              setShowForgotPassword(false);
              setResetSent(false);
            }}
          />

          <div className="relative bg-ivory rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl z-10 space-y-5 border border-champagne text-charcoal">
            <div className="w-12 h-12 rounded-2xl bg-ivory border border-champagne text-gold flex items-center justify-center shadow-xs">
              <KeyRound className="w-6 h-6" />
            </div>

            <div>
              <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-gold block">
                CREDENTIAL RECOVERY
              </span>
              <h3 className="text-xl font-luxury-serif font-bold text-charcoal mt-0.5">
                Reset Account Access
              </h3>
              <p className="text-xs text-charcoal-soft mt-1.5 leading-relaxed font-light">
                Provide your registered patron email. An exclusive single-use OTP code and recovery link will be dispatched immediately.
              </p>
            </div>

            {resetSent ? (
              <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-200 text-xs text-emerald-900 space-y-2">
                <div className="flex items-center gap-2 font-bold text-emerald-800">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Recovery Instructions Dispatched</span>
                </div>
                <p className="text-[11px] text-emerald-700">
                  Simulated OTP code: <strong className="font-mono text-emerald-900 tracking-wider">749-210</strong> (valid for 15 minutes).
                </p>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setShowForgotPassword(false);
                      setResetSent(false);
                    }}
                    className="w-full py-2 bg-charcoal text-ivory rounded-xl text-xs font-semibold hover:bg-[#383838] transition-colors cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleResetPassword} className="space-y-4 text-xs">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-charcoal-soft mb-1">
                    Registered Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                    placeholder="patron@example.com"
                    className="w-full px-4 py-3 bg-white border border-champagne/80 rounded-xl text-charcoal focus:outline-none focus:ring-2 focus:ring-gold/30 focus:border-gold"
                  />
                </div>

                <div className="flex gap-2.5 pt-1">
                  <button
                    type="submit"
                    className="flex-1 py-3 bg-charcoal hover:bg-[#383838] text-ivory font-semibold rounded-xl uppercase tracking-wider transition-all cursor-pointer animate-gold-shimmer border border-gold/40 shadow-xs"
                  >
                    Send Recovery Code
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowForgotPassword(false);
                      setResetSent(false);
                    }}
                    className="px-4 py-3 border border-champagne text-charcoal-soft hover:text-charcoal font-semibold rounded-xl cursor-pointer hover:bg-white transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

    </div>
  );
};
