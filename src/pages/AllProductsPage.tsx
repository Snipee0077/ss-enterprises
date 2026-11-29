import React, { useState, useMemo } from 'react';
import { useProducts } from '../context/ProductContext';
import { CATEGORIES } from '../data/categories';
import { ProductCard } from '../components/ui/ProductCard';
import { BackButton } from '../components/common/BackButton';
import { Breadcrumbs } from '../components/common/Breadcrumbs';
import { CategoryId } from '../types';
import {
  Filter,
  SlidersHorizontal,
  X,
  RotateCcw,
  ChevronDown,
} from 'lucide-react';

export const AllProductsPage: React.FC = () => {
  const { publishedProducts } = useProducts();
  const [selectedCategory, setSelectedCategory] = useState<CategoryId | 'all'>('all');
  const [priceRange, setPriceRange] = useState<'all' | 'under1000' | '1000to2500' | '2500to5000' | 'above5000'>('all');
  const [minRating, setMinRating] = useState<number>(0);
  const [minDiscount, setMinDiscount] = useState<number>(0);
  const [inStockOnly, setInStockOnly] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<'featured' | 'price-low' | 'price-high' | 'rating' | 'discount'>('featured');
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState<boolean>(false);

  // Filter & Sort Logic
  const filteredProducts = useMemo(() => {
    return publishedProducts.filter((product) => {
      // Category filter
      if (selectedCategory !== 'all' && product.category !== selectedCategory) {
        return false;
      }

      // Price filter
      if (priceRange === 'under1000' && product.price >= 1000) return false;
      if (priceRange === '1000to2500' && (product.price < 1000 || product.price > 2500)) return false;
      if (priceRange === '2500to5000' && (product.price < 2500 || product.price > 5000)) return false;
      if (priceRange === 'above5000' && product.price <= 5000) return false;

      // Rating filter
      if (minRating > 0 && product.rating < minRating) return false;

      // Discount filter
      if (minDiscount > 0 && product.discountPercentage < minDiscount) return false;

      // In stock
      if (inStockOnly && !product.inStock) return false;

      return true;
    }).sort((a, b) => {
      if (sortBy === 'price-low') return a.price - b.price;
      if (sortBy === 'price-high') return b.price - a.price;
      if (sortBy === 'rating') return b.rating - a.rating;
      if (sortBy === 'discount') return b.discountPercentage - a.discountPercentage;
      return (b.isTrending ? 1 : 0) - (a.isTrending ? 1 : 0);
    });
  }, [selectedCategory, priceRange, minRating, minDiscount, inStockOnly, sortBy, publishedProducts]);

  const activeFiltersCount =
    (selectedCategory !== 'all' ? 1 : 0) +
    (priceRange !== 'all' ? 1 : 0) +
    (minRating > 0 ? 1 : 0) +
    (minDiscount > 0 ? 1 : 0) +
    (inStockOnly ? 1 : 0);

  const resetFilters = () => {
    setSelectedCategory('all');
    setPriceRange('all');
    setMinRating(0);
    setMinDiscount(0);
    setInStockOnly(false);
    setSortBy('featured');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      
      {/* Navigation Breadcrumb & Back Button */}
      <div className="flex items-center gap-3 pb-3 mb-4 border-b border-champagne/50 flex-wrap">
        <BackButton fallback="/" label="Back to Home" />
        <Breadcrumbs items={[{ label: 'All Products' }]} />
      </div>

      {/* Header Bar */}
      <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-champagne/50">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-charcoal">
            All Marketplace Products
          </h1>
          <p className="text-xs sm:text-sm text-charcoal-soft mt-1">
            Browse our catalog of authentic Indian lifestyle, tech, and fashion essentials
          </p>
        </div>

        {/* Sort Controls & Mobile Filter Trigger */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsMobileFiltersOpen(true)}
            className="lg:hidden flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-champagne/50 text-xs font-semibold text-charcoal shadow-xs cursor-pointer"
          >
            <SlidersHorizontal className="w-4 h-4 text-gold-deep" />
            <span>Filters ({activeFiltersCount})</span>
          </button>

          <div className="flex items-center gap-2">
            <span className="text-xs text-charcoal-soft hidden sm:inline">Sort By:</span>
            <div className="relative">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="appearance-none bg-white border border-champagne/50 text-xs font-medium text-charcoal rounded-xl px-3.5 py-2 pr-8 focus:outline-none focus:ring-2 focus:ring-gold/20 shadow-xs cursor-pointer"
              >
                <option value="featured">Popularity & Featured</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="rating">Customer Rating</option>
                <option value="discount">Biggest Discount</option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-charcoal-soft absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Layout (Sidebar Filters + Product Grid) */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Desktop Filter Sidebar */}
        <div className="hidden lg:block space-y-6">
          <div className="bg-white rounded-2xl border border-champagne/50 p-5 shadow-xs space-y-6">
            
            <div className="flex items-center justify-between pb-4 border-b border-champagne/50">
              <div className="flex items-center gap-2 text-charcoal font-bold text-sm">
                <Filter className="w-4 h-4 text-gold-deep" />
                <span>Filters</span>
                {activeFiltersCount > 0 && (
                  <span className="w-5 h-5 rounded-full bg-champagne-light text-gold-deep text-xs flex items-center justify-center font-bold">
                    {activeFiltersCount}
                  </span>
                )}
              </div>
              {activeFiltersCount > 0 && (
                <button
                  onClick={resetFilters}
                  className="text-xs text-gold-deep hover:underline font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  Reset
                </button>
              )}
            </div>

            {/* Category Filter */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-charcoal-soft mb-3">
                Category
              </h4>
              <div className="space-y-1 text-xs">
                <button
                  onClick={() => setSelectedCategory('all')}
                  className={`w-full px-2.5 py-1.5 rounded-xl text-left flex items-center justify-between cursor-pointer ${
                    selectedCategory === 'all'
                      ? 'bg-champagne-light text-gold-deep font-bold'
                      : 'text-charcoal hover:bg-ivory'
                  }`}
                >
                  <span>All Categories</span>
                  <span>{publishedProducts.length}</span>
                </button>
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`w-full px-2.5 py-1.5 rounded-xl text-left flex items-center justify-between cursor-pointer ${
                      selectedCategory === cat.id
                        ? 'bg-champagne-light text-gold-deep font-bold'
                        : 'text-charcoal hover:bg-ivory'
                    }`}
                  >
                    <span>{cat.name}</span>
                    <span className="text-[11px] text-charcoal-soft">
                      {publishedProducts.filter((p) => p.category === cat.id).length}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Price Filter */}
            <div className="pt-4 border-t border-champagne/50">
              <h4 className="text-xs font-bold uppercase tracking-wider text-charcoal-soft mb-3">
                Price Range
              </h4>
              <div className="space-y-1.5 text-xs text-charcoal">
                {[
                  { id: 'all', label: 'All Prices' },
                  { id: 'under1000', label: 'Under ₹1,000' },
                  { id: '1000to2500', label: '₹1,000 – ₹2,500' },
                  { id: '2500to5000', label: '₹2,500 – ₹5,000' },
                  { id: 'above5000', label: 'Above ₹5,000' },
                ].map((tier) => (
                  <label key={tier.id} className="flex items-center gap-2 cursor-pointer hover:text-gold-deep">
                    <input
                      type="radio"
                      name="priceTier"
                      checked={priceRange === tier.id}
                      onChange={() => setPriceRange(tier.id as any)}
                      className="text-gold-deep focus:ring-gold"
                    />
                    <span>{tier.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Minimum Rating */}
            <div className="pt-4 border-t border-champagne/50">
              <h4 className="text-xs font-bold uppercase tracking-wider text-charcoal-soft mb-3">
                Customer Rating
              </h4>
              <div className="space-y-1.5 text-xs text-charcoal">
                {[
                  { value: 0, label: 'All Ratings' },
                  { value: 4.5, label: '4.5★ and above' },
                  { value: 4.0, label: '4.0★ and above' },
                ].map((r) => (
                  <label key={r.value} className="flex items-center gap-2 cursor-pointer hover:text-gold-deep">
                    <input
                      type="radio"
                      name="minRating"
                      checked={minRating === r.value}
                      onChange={() => setMinRating(r.value)}
                      className="text-gold-deep focus:ring-gold"
                    />
                    <span>{r.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Discount Percentage */}
            <div className="pt-4 border-t border-champagne/50">
              <h4 className="text-xs font-bold uppercase tracking-wider text-charcoal-soft mb-3">
                Minimum Discount
              </h4>
              <div className="space-y-1.5 text-xs text-charcoal">
                {[
                  { value: 0, label: 'All Discounts' },
                  { value: 30, label: '30% or more' },
                  { value: 50, label: '50% or more' },
                ].map((d) => (
                  <label key={d.value} className="flex items-center gap-2 cursor-pointer hover:text-gold-deep">
                    <input
                      type="radio"
                      name="minDiscount"
                      checked={minDiscount === d.value}
                      onChange={() => setMinDiscount(d.value)}
                      className="text-gold-deep focus:ring-gold"
                    />
                    <span>{d.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Availability */}
            <div className="pt-4 border-t border-champagne/50">
              <label className="flex items-center gap-2 text-xs text-charcoal cursor-pointer">
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => setInStockOnly(e.target.checked)}
                  className="rounded text-gold-deep focus:ring-gold"
                />
                <span className="font-medium">In-Stock Only</span>
              </label>
            </div>

          </div>
        </div>

        {/* Product Grid Area */}
        <div className="lg:col-span-3">
          
          {/* Result Count and Active Tags */}
          <div className="flex items-center justify-between mb-4 text-xs text-charcoal-soft">
            <span>
              Showing <strong className="text-charcoal font-semibold">{filteredProducts.length}</strong> products
            </span>

            {activeFiltersCount > 0 && (
              <button
                onClick={resetFilters}
                className="text-gold-deep hover:underline font-medium cursor-pointer"
              >
                Clear all filters
              </button>
            )}
          </div>

          {filteredProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-champagne/50 p-12 text-center">
              <div className="w-12 h-12 rounded-full bg-ivory text-charcoal-soft flex items-center justify-center mx-auto mb-3">
                <Filter className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-charcoal">No products match your filters</h3>
              <p className="text-xs text-charcoal-soft mt-1 max-w-sm mx-auto">
                Try widening your price range or clearing selected categories to explore the collection.
              </p>
              <button
                onClick={resetFilters}
                className="mt-4 px-4 py-2 bg-charcoal text-white text-xs font-semibold rounded-xl hover:bg-gold-deep transition-colors cursor-pointer"
              >
                Reset All Filters
              </button>
            </div>
          )}

        </div>

      </div>

      {/* Mobile Filters Drawer */}
      {isMobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            onClick={() => setIsMobileFiltersOpen(false)}
          />
          <div className="fixed inset-y-0 right-0 max-w-xs w-full bg-white shadow-2xl p-6 flex flex-col justify-between overflow-y-auto">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-champagne/50">
                <span className="text-base font-bold text-charcoal">Filter Products</span>
                <button
                  onClick={() => setIsMobileFiltersOpen(false)}
                  className="p-1 text-charcoal-soft hover:text-charcoal cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="py-4 space-y-6">
                {/* Category Mobile */}
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-charcoal-soft mb-2">Category</h4>
                  <div className="space-y-1 text-xs">
                    <button
                      onClick={() => setSelectedCategory('all')}
                      className={`w-full px-2.5 py-1.5 rounded-xl text-left cursor-pointer ${
                        selectedCategory === 'all' ? 'bg-champagne-light text-gold-deep font-bold' : 'text-charcoal'
                      }`}
                    >
                      All Categories
                    </button>
                    {CATEGORIES.map((cat) => (
                      <button
                        key={cat.id}
                        onClick={() => setSelectedCategory(cat.id)}
                        className={`w-full px-2.5 py-1.5 rounded-xl text-left cursor-pointer ${
                          selectedCategory === cat.id ? 'bg-champagne-light text-gold-deep font-bold' : 'text-charcoal'
                        }`}
                      >
                        {cat.name}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Price Mobile */}
                <div className="pt-4 border-t border-champagne/50">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-charcoal-soft mb-2">Price</h4>
                  <div className="space-y-1.5 text-xs text-charcoal">
                    {[
                      { id: 'all', label: 'All Prices' },
                      { id: 'under1000', label: 'Under ₹1,000' },
                      { id: '1000to2500', label: '₹1,000 – ₹2,500' },
                      { id: '2500to5000', label: '₹2,500 – ₹5,000' },
                      { id: 'above5000', label: 'Above ₹5,000' },
                    ].map((tier) => (
                      <label key={tier.id} className="flex items-center gap-2">
                        <input
                          type="radio"
                          name="mobilePrice"
                          checked={priceRange === tier.id}
                          onChange={() => setPriceRange(tier.id as any)}
                          className="text-gold-deep"
                        />
                        <span>{tier.label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-champagne/50 flex gap-2">
              <button
                onClick={resetFilters}
                className="flex-1 py-2.5 border border-champagne/50 text-charcoal text-xs font-semibold rounded-xl cursor-pointer"
              >
                Reset
              </button>
              <button
                onClick={() => setIsMobileFiltersOpen(false)}
                className="flex-1 py-2.5 bg-charcoal text-white text-xs font-semibold rounded-xl cursor-pointer hover:bg-gold-deep"
              >
                Apply ({filteredProducts.length})
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
