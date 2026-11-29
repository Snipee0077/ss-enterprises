import React, { useState, useMemo } from 'react';
import { useRouter } from '../router/RouterContext';
import { useProducts } from '../context/ProductContext';
import { ProductCard } from '../components/ui/ProductCard';
import { BackButton } from '../components/common/BackButton';
import { Breadcrumbs } from '../components/common/Breadcrumbs';
import { Search, ChevronDown } from 'lucide-react';

export const SearchResultsPage: React.FC = () => {
  const { params, navigate } = useRouter();
  const { publishedProducts } = useProducts();
  const query = params.searchQuery || '';
  const [sortBy, setSortBy] = useState<'relevance' | 'price-low' | 'price-high' | 'rating'>('relevance');

  const searchResults = useMemo(() => {
    if (!query.trim()) return publishedProducts;

    const lowerQuery = query.toLowerCase();
    return publishedProducts.filter((p) => {
      return (
        p.name.toLowerCase().includes(lowerQuery) ||
        p.brand.toLowerCase().includes(lowerQuery) ||
        p.category.toLowerCase().includes(lowerQuery) ||
        p.description.toLowerCase().includes(lowerQuery)
      );
    }).sort((a, b) => {
      if (sortBy === 'price-low') return a.price - b.price;
      if (sortBy === 'price-high') return b.price - a.price;
      if (sortBy === 'rating') return b.rating - a.rating;
      return 0;
    });
  }, [publishedProducts, query, sortBy]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      
      {/* Navigation Breadcrumb & Back Button */}
      <div className="flex items-center gap-3 pb-3 border-b border-champagne/50 flex-wrap">
        <BackButton fallback="/products" label="Back to Products" />
        <Breadcrumbs
          items={[
            { label: 'All Products', path: '/products' },
            { label: query ? `Search: "${query}"` : 'Search' },
          ]}
        />
      </div>

      {/* Search Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-champagne/50 gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-charcoal-soft mb-1">
            <Search className="w-3.5 h-3.5 text-gold-deep" />
            <span>Search Results</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-charcoal">
            {query ? `Results for "${query}"` : 'All Products'}
          </h1>
          <p className="text-xs text-charcoal-soft mt-1">
            Found <strong className="text-charcoal font-semibold">{searchResults.length}</strong> matching products across SS ENTERPRISES
          </p>
        </div>

        {/* Sort */}
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <span className="text-xs text-charcoal-soft">Sort By:</span>
          <div className="relative">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="appearance-none bg-white border border-champagne/50 text-xs font-medium text-charcoal rounded-xl px-3.5 py-2 pr-8 focus:outline-none focus:ring-2 focus:ring-gold/20 shadow-xs cursor-pointer"
            >
              <option value="relevance">Best Match</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-charcoal-soft absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Grid or Empty */}
      {searchResults.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {searchResults.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-champagne/50 p-12 text-center max-w-lg mx-auto shadow-xs">
          <div className="w-14 h-14 rounded-full bg-champagne-light text-gold-deep flex items-center justify-center mx-auto mb-4">
            <Search className="w-7 h-7" />
          </div>
          <h3 className="text-lg font-bold text-charcoal">No results found for "{query}"</h3>
          <p className="text-xs text-charcoal-soft mt-1.5 leading-relaxed">
            Check the spelling or try searching for broader keywords like "Kurta", "Headphones", "Saree", "Diffuser", or "Leather".
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            {['Silk Saree', 'Smartwatch', 'Headphones', 'Linen Shirt', 'Ayurvedic Oil', 'Yoga Mat'].map((suggestion) => (
              <button
                key={suggestion}
                onClick={() => navigate('/search', { searchQuery: suggestion })}
                className="px-3 py-1.5 rounded-xl bg-ivory hover:bg-champagne-light hover:text-gold-deep text-xs font-medium text-charcoal transition-colors border border-champagne/50 cursor-pointer"
              >
                {suggestion}
              </button>
            ))}
          </div>
        </div>
      )}

    </div>
  );
};
