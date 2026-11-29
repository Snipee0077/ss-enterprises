import React from 'react';
import { CATEGORIES } from '../../data/categories';
import { useRouter } from '../../router/RouterContext';
import {
  Laptop,
  Shirt,
  Sparkles,
  Heart,
  Home,
  Footprints,
  Watch,
  Apple,
  Dumbbell,
  Grid,
} from 'lucide-react';
import { CategoryId } from '../../types';

const CATEGORY_ICONS: Record<CategoryId, React.ReactNode> = {
  electronics: <Laptop className="w-4 h-4" />,
  'mens-fashion': <Shirt className="w-4 h-4" />,
  'womens-fashion': <Sparkles className="w-4 h-4" />,
  'beauty-personal-care': <Heart className="w-4 h-4" />,
  'home-kitchen': <Home className="w-4 h-4" />,
  footwear: <Footprints className="w-4 h-4" />,
  'watches-accessories': <Watch className="w-4 h-4" />,
  grocery: <Apple className="w-4 h-4" />,
  'sports-fitness': <Dumbbell className="w-4 h-4" />,
};

export const CategoryBar: React.FC = () => {
  const { navigate, currentPath, params } = useRouter();

  return (
    <div className="bg-white border-b border-champagne/50 shadow-xs relative z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between overflow-x-auto no-scrollbar py-2 gap-2 sm:gap-3">
          
          {/* All Categories shortcut */}
          <button
            onClick={() => navigate('/products')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              currentPath === '/products' && !params.categorySlug
                ? 'bg-charcoal text-white shadow-xs'
                : 'text-charcoal hover:text-gold-deep hover:bg-champagne-light'
            }`}
          >
            <Grid className="w-3.5 h-3.5" />
            <span>All Departments</span>
          </button>

          <div className="h-4 w-px bg-champagne/50 shrink-0 hidden sm:block" />

          {/* 9 Categories */}
          {CATEGORIES.map((cat) => {
            const isActive = currentPath === '/category' && params.categorySlug === cat.slug;
            return (
              <button
                key={cat.id}
                onClick={() => navigate('/category', { categorySlug: cat.slug })}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                  isActive
                    ? 'bg-charcoal text-white shadow-xs font-semibold'
                    : 'text-charcoal hover:text-gold-deep hover:bg-champagne-light'
                }`}
              >
                <span className={isActive ? 'text-white' : 'text-gold-deep'}>
                  {CATEGORY_ICONS[cat.id]}
                </span>
                <span>{cat.name}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
