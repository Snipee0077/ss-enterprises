import React, { useState, useMemo } from 'react';
import { useRouter } from '../router/RouterContext';
import { CATEGORIES } from '../data/categories';
import { useProducts } from '../context/ProductContext';
import { ProductCard } from '../components/ui/ProductCard';
import { BackButton } from '../components/common/BackButton';
import { Breadcrumbs } from '../components/common/Breadcrumbs';
import { ChevronDown } from 'lucide-react';

export const CategoryPage: React.FC = () => {
  const { params } = useRouter();
  const { publishedProducts } = useProducts();
  const [sortBy, setSortBy] = useState<'featured' | 'price-low' | 'price-high' | 'rating' | 'discount'>('featured');
  const [minRating, setMinRating] = useState<number>(0);

  const currentCategory = useMemo(() => {
    return CATEGORIES.find((c) => c.slug === params.categorySlug) || CATEGORIES[0];
  }, [params.categorySlug]);

  const categoryProducts = useMemo(() => {
    return publishedProducts
      .filter((p) => p.category === currentCategory.id)
      .filter((p) => (minRating > 0 ? p.rating >= minRating : true))
      .sort((a, b) => {
        if (sortBy === 'price-low') return a.price - b.price;
        if (sortBy === 'price-high') return b.price - a.price;
        if (sortBy === 'rating') return b.rating - a.rating;
        if (sortBy === 'discount') return b.discountPercentage - a.discountPercentage;
        return (b.isTrending ? 1 : 0) - (a.isTrending ? 1 : 0);
      });
  }, [publishedProducts, currentCategory, sortBy, minRating]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      
      {/* Navigation Breadcrumb & Back Button */}
      <div className="flex items-center gap-3 pb-3 border-b border-champagne/50 flex-wrap">
        <BackButton fallback="/products" label="Back to Departments" />
        <Breadcrumbs
          items={[
            { label: 'All Products', path: '/products' },
            { label: currentCategory.name },
          ]}
        />
      </div>

      {/* Category Hero Banner in Natural & Elegant Palette */}
      <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-charcoal to-charcoal text-white p-6 sm:p-10 shadow-md border border-charcoal">
        <div className="max-w-2xl relative z-10">
          {currentCategory.badge && (
            <span className="inline-block px-3 py-1 rounded-full bg-gold/30 backdrop-blur-md text-champagne-light text-xs font-bold mb-3 border border-gold/40">
              {currentCategory.badge}
            </span>
          )}
          <h1 className="text-2xl sm:text-4xl font-black tracking-tight">
            {currentCategory.name}
          </h1>
          <p className="mt-2 text-xs sm:text-sm text-ivory/80 max-w-lg leading-relaxed">
            {currentCategory.description}
          </p>
          <p className="mt-4 text-xs text-champagne-light font-semibold">
            Showing {categoryProducts.length} verified products in this department
          </p>
        </div>

        {/* Ambient background decoration */}
        <div className="absolute right-0 top-0 bottom-0 w-1/3 opacity-20 mix-blend-overlay hidden md:block overflow-hidden">
          <img
            src={currentCategory.image}
            alt={currentCategory.name}
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      {/* Sort & Quick Filter Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-white rounded-2xl border border-champagne/50 shadow-xs">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          <span className="text-xs font-semibold text-charcoal-soft">Filter Rating:</span>
          <button
            onClick={() => setMinRating(0)}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
              minRating === 0 ? 'bg-charcoal text-white' : 'bg-ivory text-charcoal hover:bg-champagne-light'
            }`}
          >
            All Ratings
          </button>
          <button
            onClick={() => setMinRating(4.5)}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
              minRating === 4.5 ? 'bg-charcoal text-white' : 'bg-ivory text-charcoal hover:bg-champagne-light'
            }`}
          >
            4.5★ and above
          </button>
          <button
            onClick={() => setMinRating(4.7)}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
              minRating === 4.7 ? 'bg-charcoal text-white' : 'bg-ivory text-charcoal hover:bg-champagne-light'
            }`}
          >
            Top Rated (4.7★+)
          </button>
        </div>

        <div className="flex items-center gap-2 self-end sm:self-auto">
          <span className="text-xs text-charcoal-soft">Sort By:</span>
          <div className="relative">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="appearance-none bg-white border border-champagne/50 text-xs font-medium text-charcoal rounded-xl px-3.5 py-1.5 pr-8 focus:outline-none focus:ring-2 focus:ring-gold/20 shadow-xs cursor-pointer"
            >
              <option value="featured">Featured Picks</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
              <option value="discount">Biggest Discount</option>
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-charcoal-soft absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Category Products Grid */}
      {categoryProducts.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {categoryProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-champagne/50 p-12 text-center">
          <p className="text-sm font-bold text-charcoal">No products match the selected rating threshold.</p>
          <button
            onClick={() => setMinRating(0)}
            className="mt-3 px-4 py-2 bg-charcoal text-white text-xs font-semibold rounded-xl hover:bg-gold-deep cursor-pointer"
          >
            Clear Filters
          </button>
        </div>
      )}

    </div>
  );
};
