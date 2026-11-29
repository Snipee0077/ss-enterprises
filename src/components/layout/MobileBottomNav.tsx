import React from 'react';
import { Home, LayoutGrid, Heart, ShoppingBag, User, LucideIcon } from 'lucide-react';
import { useRouter, RoutePath } from '../../router/RouterContext';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useAuth } from '../../context/AuthContext';

export const MobileBottomNav: React.FC = () => {
  const { currentPath, navigate } = useRouter();
  const { totalItems } = useCart();
  const { totalWishlistItems } = useWishlist();
  const { isLoggedIn } = useAuth();

  interface NavItem {
    label: string;
    icon: LucideIcon;
    path: RoutePath;
    badge?: number;
    isActive: boolean;
  }

  const navItems: NavItem[] = [
    {
      label: 'Home',
      icon: Home,
      path: '/',
      isActive: currentPath === '/',
    },
    {
      label: 'Products',
      icon: LayoutGrid,
      path: '/products',
      isActive: currentPath === '/products' || currentPath === '/category',
    },
    {
      label: 'Wishlist',
      icon: Heart,
      path: '/wishlist',
      badge: totalWishlistItems > 0 ? totalWishlistItems : undefined,
      isActive: currentPath === '/wishlist',
    },
    {
      label: 'Cart',
      icon: ShoppingBag,
      path: '/cart',
      badge: totalItems > 0 ? totalItems : undefined,
      isActive: currentPath === '/cart' || currentPath === '/checkout',
    },
    {
      label: 'Account',
      icon: User,
      path: isLoggedIn ? '/account' : '/login',
      isActive: currentPath === '/account' || currentPath === '/orders' || currentPath === '/login' || currentPath === '/signup',
    },
  ];

  return (
    <nav
      aria-label="Mobile Navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-champagne/50 px-2 py-1.5 shadow-[0_-4px_16px_rgba(0,0,0,0.05)] safe-area-pb"
    >
      <div className="grid grid-cols-5 items-center">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = item.isActive;

          return (
            <button
              key={item.label}
              type="button"
              onClick={() => navigate(item.path)}
              className={`flex flex-col items-center justify-center py-1 relative transition-colors ${
                active ? 'text-gold-deep' : 'text-charcoal-soft hover:text-charcoal'
              }`}
            >
              <div className="relative">
                <Icon
                  className={`w-5 h-5 transition-transform ${
                    active ? 'scale-110 text-gold-deep' : 'text-charcoal-soft'
                  }`}
                  strokeWidth={active ? 2.5 : 2}
                />
                {typeof item.badge === 'number' && item.badge > 0 && (
                  <span className="absolute -top-1.5 -right-2.5 min-w-4 h-4 px-1 rounded-full bg-charcoal text-white text-[10px] font-bold flex items-center justify-center shadow-xs">
                    {item.badge > 99 ? '99+' : item.badge}
                  </span>
                )}
              </div>
              <span
                className={`text-[10px] mt-1 font-medium transition-colors ${
                  active ? 'font-bold text-gold-deep' : 'text-charcoal-soft'
                }`}
              >
                {item.label}
              </span>
              {active && (
                <span className="w-1.5 h-1.5 rounded-full bg-gold mt-0.5" />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
};
