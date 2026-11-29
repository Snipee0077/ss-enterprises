import React, { useState, useRef, useEffect } from 'react';
import {
  Search,
  Heart,
  ShoppingBag,
  User,
  Menu,
  X,
  ChevronRight,
  Sparkles,
  PackageCheck,
  LogOut,
  LogIn,
  ShieldCheck,
  MapPin,
} from 'lucide-react';
import { useRouter } from '../../router/RouterContext';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useAuth } from '../../context/AuthContext';
import { useProducts } from '../../context/ProductContext';
import { CATEGORIES } from '../../data/categories';

export const Navbar: React.FC = () => {
  const { navigate, currentPath } = useRouter();
  const { totalItems } = useCart();
  const { totalWishlistItems } = useWishlist();
  const { user, isLoggedIn, logout } = useAuth();
  const { publishedProducts } = useProducts();

  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isAccountMenuOpen, setIsAccountMenuOpen] = useState(false);

  const searchContainerRef = useRef<HTMLDivElement>(null);
  const accountMenuRef = useRef<HTMLDivElement>(null);

  // Suggestions filtered by name, brand, or category from live products
  const filteredSuggestions = searchQuery.trim().length > 1
    ? publishedProducts.filter(
        (p) =>
          p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.brand.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.category.toLowerCase().includes(searchQuery.toLowerCase())
      ).slice(0, 6)
    : [];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setIsSearchOpen(false);
      navigate('/search', { searchQuery: searchQuery.trim() });
    }
  };

  const handleSelectProduct = (productId: string) => {
    setIsSearchOpen(false);
    setSearchQuery('');
    navigate('/product', { productId });
  };

  const handleSelectCategory = (categorySlug: string) => {
    setIsMobileMenuOpen(false);
    navigate('/category', { categorySlug });
  };

  // Close suggestions and account dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target as Node)) {
        setIsSearchOpen(false);
      }
      if (accountMenuRef.current && !accountMenuRef.current.contains(e.target as Node)) {
        setIsAccountMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-champagne/50 shadow-xs transition-shadow">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-18 gap-4 lg:gap-8">
          
          {/* Mobile Menu Button & Brand Logo */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className="lg:hidden p-2 text-charcoal hover:text-gold-deep hover:bg-champagne-light rounded-xl transition-colors cursor-pointer"
              aria-label="Open mobile menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <button
              onClick={() => navigate('/')}
              className="text-left group flex flex-col justify-center cursor-pointer"
            >
              <div className="flex items-center gap-1.5">
                <span className="text-xl sm:text-2xl font-black tracking-tight text-charcoal group-hover:text-gold-deep transition-colors">
                  SS ENTERPRISES
                </span>
                <span className="w-2 h-2 rounded-full bg-gold hidden sm:inline-block" />
              </div>
              <span className="text-[10px] tracking-wider uppercase font-semibold text-charcoal-soft hidden sm:block">
                Everything You Need. All in One Place.
              </span>
            </button>

            {/* Delivery Location Indicator */}
            <div className="hidden xl:flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-champagne-light border border-champagne/50 text-xs">
              <MapPin className="w-3.5 h-3.5 text-gold-deep shrink-0" />
              <div className="leading-tight">
                <span className="text-[9px] text-charcoal-soft block uppercase font-bold tracking-wider">Deliver to</span>
                <span className="font-bold text-charcoal text-[11px]">Gurugram</span>
              </div>
            </div>
          </div>

          {/* Search Bar with Autocomplete Dropdown */}
          <div ref={searchContainerRef} className="flex-1 max-w-xl relative hidden md:block">
            <form onSubmit={handleSearchSubmit} className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setIsSearchOpen(true);
                }}
                onFocus={() => setIsSearchOpen(true)}
                placeholder="Search 40+ products, electronics, silk sarees, kurtas, beauty..."
                className="w-full pl-11 pr-24 py-2.5 bg-ivory border border-champagne/50 rounded-xl text-sm text-charcoal placeholder-charcoal-soft/70 focus:outline-none focus:ring-2 focus:ring-gold/20 focus:border-gold transition-all"
              />
              <Search className="w-4 h-4 text-charcoal-soft absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              <button
                type="submit"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 px-3.5 py-1.5 bg-charcoal text-white text-xs font-semibold rounded-lg hover:bg-gold-deep transition-colors shadow-xs cursor-pointer"
              >
                Search
              </button>
            </form>

            {/* Suggestions Modal / Dropdown */}
            {isSearchOpen && searchQuery.trim().length > 1 && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-xl border border-champagne/50 overflow-hidden z-50 animate-in fade-in-50 zoom-in-95">
                <div className="p-2 border-b border-champagne/50 bg-ivory flex items-center justify-between text-xs text-charcoal-soft font-medium">
                  <span>Product suggestions for "{searchQuery}"</span>
                  <span className="text-[11px] font-semibold text-gold-deep">{filteredSuggestions.length} items found</span>
                </div>

                {filteredSuggestions.length > 0 ? (
                  <div className="divide-y divide-champagne/50 max-h-80 overflow-y-auto">
                    {filteredSuggestions.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSelectProduct(item.id)}
                        className="w-full p-2.5 flex items-center gap-3 text-left hover:bg-champagne-light transition-colors group cursor-pointer"
                      >
                        <img
                          src={item.images[0]}
                          alt={item.name}
                          className="w-10 h-10 object-cover rounded-lg bg-ivory shrink-0 border border-champagne/50"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src =
                              'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=100&q=80';
                          }}
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-semibold text-charcoal group-hover:text-gold-deep truncate">
                            {item.name}
                          </p>
                          <div className="flex items-center gap-2 text-[11px] text-charcoal-soft mt-0.5">
                            <span>{item.brand}</span>
                            <span>·</span>
                            <span className="font-semibold text-charcoal tabular-nums">
                              ₹{item.price.toLocaleString('en-IN')}
                            </span>
                            <span className="text-gold-deep font-bold">{item.discountPercentage}% off</span>
                          </div>
                        </div>
                        <ChevronRight className="w-4 h-4 text-champagne group-hover:text-gold-deep shrink-0" />
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={handleSearchSubmit}
                      className="w-full py-2.5 bg-ivory text-center text-xs font-semibold text-gold-deep hover:bg-champagne-light transition-colors cursor-pointer"
                    >
                      View all results for "{searchQuery}" →
                    </button>
                  </div>
                ) : (
                  <div className="p-6 text-center text-sm text-charcoal-soft">
                    <p>No products match "{searchQuery}"</p>
                    <p className="text-xs text-charcoal-soft/70 mt-1">Try searching for Saree, Kurta, Headphones, Smartwatch, or Honey</p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Quick Actions: All Products, Account, Wishlist, Cart */}
          <div className="flex items-center gap-2 sm:gap-4">
            
            {/* Quick Catalog Link */}
            <button
              onClick={() => navigate('/products')}
              className={`hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl transition-colors cursor-pointer ${
                currentPath === '/products'
                  ? 'bg-champagne-light text-gold-deep border border-gold/20'
                  : 'text-charcoal hover:text-gold-deep hover:bg-champagne-light'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-gold-deep" />
              <span>Explore All</span>
            </button>

            {/* Account Menu */}
            <div ref={accountMenuRef} className="relative">
              <button
                onClick={() => setIsAccountMenuOpen((prev) => !prev)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                  isAccountMenuOpen ? 'bg-champagne-light text-gold-deep' : 'text-charcoal hover:bg-champagne-light'
                }`}
                aria-label="Account Menu"
              >
                <div className="w-7 h-7 rounded-full bg-champagne-light text-gold-deep flex items-center justify-center font-bold text-xs">
                  {isLoggedIn && user ? user.name.charAt(0) : <User className="w-3.5 h-3.5" />}
                </div>
                <div className="hidden xl:flex flex-col text-left">
                  <span className="text-[10px] text-charcoal-soft font-medium leading-none">
                    {isLoggedIn ? 'Hello,' : 'Sign in'}
                  </span>
                  <span className="font-semibold text-charcoal leading-tight truncate max-w-[80px]">
                    {isLoggedIn && user ? user.name.split(' ')[0] : 'Account'}
                  </span>
                </div>
              </button>

              {isAccountMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-champagne/50 py-2 z-50 animate-in fade-in-50 zoom-in-95">
                  <div className="px-4 py-2 border-b border-champagne/50">
                    <p className="text-xs text-charcoal-soft">Welcome to SS ENTERPRISES</p>
                    <p className="text-sm font-bold text-charcoal truncate">
                      {isLoggedIn && user ? user.name : 'Guest Shopper'}
                    </p>
                  </div>

                  <div className="py-1">
                    {isLoggedIn ? (
                      <>
                        <button
                          onClick={() => {
                            setIsAccountMenuOpen(false);
                            navigate('/account');
                          }}
                          className="w-full px-4 py-2 text-left text-xs text-charcoal hover:bg-champagne-light flex items-center gap-2 cursor-pointer"
                        >
                          <User className="w-3.5 h-3.5 text-gold-deep" />
                          My Profile & Addresses
                        </button>
                        <button
                          onClick={() => {
                            setIsAccountMenuOpen(false);
                            navigate('/orders');
                          }}
                          className="w-full px-4 py-2 text-left text-xs text-charcoal hover:bg-champagne-light flex items-center gap-2 cursor-pointer"
                        >
                          <PackageCheck className="w-3.5 h-3.5 text-gold-deep" />
                          My Orders & Tracking
                        </button>
                        <button
                          onClick={() => {
                            setIsAccountMenuOpen(false);
                            navigate('/wishlist');
                          }}
                          className="w-full px-4 py-2 text-left text-xs text-charcoal hover:bg-champagne-light flex items-center gap-2 cursor-pointer"
                        >
                          <Heart className="w-3.5 h-3.5 text-gold-deep" />
                          My Wishlist ({totalWishlistItems})
                        </button>
                        <div className="my-1 border-t border-champagne/50" />
                        <button
                          onClick={() => {
                            setIsAccountMenuOpen(false);
                            logout();
                          }}
                          className="w-full px-4 py-2 text-left text-xs text-rose-600 hover:bg-rose-50 flex items-center gap-2 font-medium cursor-pointer"
                        >
                          <LogOut className="w-3.5 h-3.5" />
                          Logout Demo Account
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          onClick={() => {
                            setIsAccountMenuOpen(false);
                            navigate('/login');
                          }}
                          className="w-full px-4 py-2 text-left text-xs font-semibold text-gold-deep hover:bg-champagne-light flex items-center gap-2 cursor-pointer"
                        >
                          <LogIn className="w-3.5 h-3.5" />
                          Sign In
                        </button>
                        <button
                          onClick={() => {
                            setIsAccountMenuOpen(false);
                            navigate('/signup');
                          }}
                          className="w-full px-4 py-2 text-left text-xs text-charcoal hover:bg-champagne-light flex items-center gap-2 cursor-pointer"
                        >
                          Create New Account
                        </button>
                        <button
                          onClick={() => {
                            setIsAccountMenuOpen(false);
                            navigate('/orders');
                          }}
                          className="w-full px-4 py-2 text-left text-xs text-charcoal hover:bg-champagne-light flex items-center gap-2 cursor-pointer"
                        >
                          <PackageCheck className="w-3.5 h-3.5 text-gold-deep" />
                          Track Orders
                        </button>
                      </>
                    )}

                    <div className="my-1 border-t border-champagne/50" />
                    <button
                      onClick={() => {
                        setIsAccountMenuOpen(false);
                        navigate('/admin');
                      }}
                      className="w-full px-4 py-2 text-left text-xs font-semibold text-gold-deep bg-champagne-light/60 hover:bg-champagne-light flex items-center gap-2 rounded-b-xl transition-colors cursor-pointer"
                    >
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>Admin Portal (Owner)</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Wishlist Button */}
            <button
              onClick={() => navigate('/wishlist')}
              className="relative p-2 text-charcoal hover:text-gold-deep hover:bg-champagne-light rounded-xl transition-colors cursor-pointer"
              aria-label={`Wishlist with ${totalWishlistItems} items`}
            >
              <Heart className="w-5 h-5" />
              {totalWishlistItems > 0 && (
                <span className="absolute -top-1 -right-1 w-4.5 h-4.5 bg-charcoal text-white text-[10px] font-bold rounded-full flex items-center justify-center ring-2 ring-white">
                  {totalWishlistItems}
                </span>
              )}
            </button>

            {/* Shopping Cart Button */}
            <button
              onClick={() => navigate('/cart')}
              className="flex items-center gap-2 px-3.5 py-2 bg-charcoal hover:bg-gold-deep text-white rounded-xl shadow-xs transition-colors cursor-pointer active:scale-98"
              aria-label={`Shopping cart with ${totalItems} items`}
            >
              <div className="relative">
                <ShoppingBag className="w-4 h-4" />
                {totalItems > 0 && (
                  <span className="absolute -top-2 -right-2.5 w-4.5 h-4.5 bg-champagne-light text-charcoal text-[10px] font-black rounded-full flex items-center justify-center ring-1 ring-gold">
                    {totalItems}
                  </span>
                )}
              </div>
              <span className="text-xs font-semibold hidden sm:inline-block">Cart</span>
            </button>
          </div>
        </div>

        {/* Mobile Search Input (Visible on small screens) */}
        <div className="pb-3 md:hidden">
          <form onSubmit={handleSearchSubmit} className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products, brands, categories..."
              className="w-full pl-10 pr-20 py-2 bg-ivory border border-champagne/50 rounded-xl text-xs text-charcoal placeholder-charcoal-soft/70 focus:outline-none focus:ring-2 focus:ring-gold/20"
            />
            <Search className="w-4 h-4 text-charcoal-soft absolute left-3 top-1/2 -translate-y-1/2" />
            <button
              type="submit"
              className="absolute right-1 top-1/2 -translate-y-1/2 px-2.5 py-1 bg-charcoal text-white text-xs font-semibold rounded-lg hover:bg-gold-deep cursor-pointer"
            >
              Search
            </button>
          </form>
        </div>
      </div>

      {/* Mobile Drawer Navigation */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity"
            onClick={() => setIsMobileMenuOpen(false)}
          />
          <div className="fixed inset-y-0 left-0 max-w-xs w-full bg-white shadow-2xl p-6 flex flex-col justify-between overflow-y-auto">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-champagne/50">
                <div className="flex items-center gap-1.5">
                  <span className="text-lg font-black text-charcoal">SS ENTERPRISES</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-gold" />
                </div>
                <button
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="p-1.5 text-charcoal-soft hover:text-charcoal cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="py-4">
                <p className="text-[11px] font-bold uppercase tracking-wider text-charcoal-soft mb-2">
                  Marketplace Categories
                </p>
                <div className="space-y-1">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => handleSelectCategory(cat.slug)}
                      className="w-full px-3 py-2 text-left text-xs font-medium text-charcoal hover:text-gold-deep hover:bg-champagne-light rounded-xl flex items-center justify-between transition-colors cursor-pointer"
                    >
                      <span>{cat.name}</span>
                      <span className="text-[10px] font-semibold text-gold-deep">{cat.itemCount}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="py-4 border-t border-champagne/50 space-y-1">
                <p className="text-[11px] font-bold uppercase tracking-wider text-charcoal-soft mb-2">
                  Account & Support
                </p>
                <button
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    navigate('/account');
                  }}
                  className="w-full px-3 py-2 text-left text-xs text-charcoal hover:bg-champagne-light rounded-xl block cursor-pointer"
                >
                  My Profile & Addresses
                </button>
                <button
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    navigate('/orders');
                  }}
                  className="w-full px-3 py-2 text-left text-xs text-charcoal hover:bg-champagne-light rounded-xl block cursor-pointer"
                >
                  My Orders & Tracking
                </button>
                <button
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    navigate('/wishlist');
                  }}
                  className="w-full px-3 py-2 text-left text-xs text-charcoal hover:bg-champagne-light rounded-xl block cursor-pointer"
                >
                  Wishlist ({totalWishlistItems})
                </button>
                <button
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    navigate('/faq');
                  }}
                  className="w-full px-3 py-2 text-left text-xs text-charcoal hover:bg-champagne-light rounded-xl block cursor-pointer"
                >
                  Help & FAQs
                </button>
                <button
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    navigate('/contact');
                  }}
                  className="w-full px-3 py-2 text-left text-xs text-charcoal hover:bg-champagne-light rounded-xl block cursor-pointer"
                >
                  Contact Customer Care
                </button>
              </div>
            </div>

            <div className="pt-4 border-t border-champagne/50 text-xs text-charcoal-soft space-y-2">
              <div className="flex items-center gap-2 p-2 rounded-xl bg-champagne-light border border-champagne/50">
                <MapPin className="w-3.5 h-3.5 text-gold-deep shrink-0" />
                <span className="text-[11px] font-bold text-charcoal">Currently delivering in Gurugram</span>
              </div>
              <div>
                <p className="font-semibold text-charcoal">Need immediate help?</p>
                <p className="text-[11px] mt-0.5 text-gold-deep font-bold">Helpline: 8285175906</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
